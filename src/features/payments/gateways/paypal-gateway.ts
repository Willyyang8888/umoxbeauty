import * as crypto from "node:crypto";

import { env } from "@/lib/env";
import {
  resolvePayPalCaptureStatus,
  resolvePayPalOrderStatus
} from "@/lib/transaction-status";
import type {
  CreatePaymentInput,
  CreatePaymentResult,
  GatewayWebhookEvent,
  PaymentGateway,
  PaymentStatusResult,
  RefundPaymentInput,
  RefundResult
} from "@/features/payments/types";

type AccessTokenCache = {
  token: string;
  expiresAt: number;
};

let tokenCache: AccessTokenCache | null = null;

function apiBase(): string {
  return env.PAYPAL_ENVIRONMENT === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

function requireCredentials(): { clientId: string; clientSecret: string } {
  if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) {
    throw new Error("PayPal credentials are not configured.");
  }
  return {
    clientId: env.PAYPAL_CLIENT_ID,
    clientSecret: env.PAYPAL_CLIENT_SECRET
  };
}

async function getAccessToken(): Promise<string> {
  const now = Date.now();
  if (tokenCache && tokenCache.expiresAt - now > 60_000) {
    return tokenCache.token;
  }

  const { clientId, clientSecret } = requireCredentials();
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(`${apiBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
      "Accept-Language": "en_US"
    },
    body: "grant_type=client_credentials"
  });

  if (!res.ok) {
    throw new Error(`PayPal OAuth failed with status ${res.status}`);
  }

  const json = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache = {
    token: json.access_token,
    expiresAt: now + json.expires_in * 1000
  };
  return tokenCache.token;
}

async function paypalRequest<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown; idempotencyKey?: string } = {}
): Promise<T> {
  const token = await getAccessToken();
  const method = options.method ?? "GET";
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "PayPal-Partner-Attribution-Id": "Platform",
    "Prefer": "return=representation"
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.idempotencyKey) {
    headers["PayPal-Request-Id"] = options.idempotencyKey;
  }

  const res = await fetch(`${apiBase()}${path}`, {
    method,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayPal API ${method} ${path} failed: ${res.status} ${text.slice(0, 400)}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

function extractApprovalLink(links: Array<{ rel: string; href: string }>): string | undefined {
  const match = links.find((l) => l.rel === "payer-action" || l.rel === "approve");
  return match?.href;
}

type ClientTokenResult = {
  clientToken: string;
  expiresAt: number;
};

let clientTokenCache: ClientTokenResult | null = null;

export class PayPalGateway implements PaymentGateway {
  async generateClientToken(): Promise<string> {
    const now = Date.now();
    if (clientTokenCache && clientTokenCache.expiresAt - now > 60_000) {
      return clientTokenCache.clientToken;
    }

    const result = await paypalRequest<{ client_token: string; expires_in: number }>(
      "/v1/identity/generate-token",
      { method: "POST" }
    );

    clientTokenCache = {
      clientToken: result.client_token,
      expiresAt: now + result.expires_in * 1000
    };
    return clientTokenCache.clientToken;
  }

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    const amountValue = (input.amount / 100).toFixed(2);
    const customerName = input.donorName?.trim() || "Customer";
    const [firstName, lastName] = (() => {
      const parts = customerName.split(/\s+/);
      if (parts.length === 0) return ["Customer", "Image"];
      if (parts.length === 1) return [parts[0] ?? "Customer", "Image"];
      const first = parts[0] ?? "Customer";
      const last = parts.slice(1).join(" ") || "Image";
      return [first, last];
    })();
    const donorEmail =
      input.donorEmail?.trim() || `orders+${input.transactionId.slice(0, 8)}@mokimage.com`;

    const body = {
      intent: "CAPTURE" as const,
      purchase_units: [
        {
          reference_id: input.transactionId,
          description: `MOK Image product photography project ${input.publicReference}`,
          custom_id: input.transactionId,
          invoice_id: input.publicReference,
          amount: {
            currency_code: input.currency,
            value: amountValue
          },
          shipping: {
            name: {
              full_name: customerName
            },
            address: {
              address_line_1: "595 Burrard St",
              admin_area_2: "Vancouver",
              admin_area_1: "BC",
              postal_code: "V7X 1B7",
              country_code: "CA"
            }
          },
          payee: env.PAYPAL_MERCHANT_ID
            ? { merchant_id: env.PAYPAL_MERCHANT_ID }
            : undefined,
          soft_descriptor: "MOK IMAGE"
        }
      ],
      payer: {
        email_address: donorEmail,
        name: {
          given_name: firstName,
          surname: lastName
        },
        address: {
          address_line_1: "595 Burrard St",
          admin_area_2: "Vancouver",
          admin_area_1: "BC",
          postal_code: "V7X 1B7",
          country_code: "CA"
        }
      },
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "MOK IMAGE",
            locale: "en-CA",
            landing_page: "GUEST_CHECKOUT" as const,
            shipping_preference: "SET_PROVIDED_ADDRESS" as const,
            user_action: "PAY_NOW" as const,
            return_url: input.returnUrl,
            cancel_url: input.returnUrl + "?status=cancel",
            payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED" as const
          }
        }
      }
    };

    const order = await paypalRequest<{
      id: string;
      status: string;
      links: Array<{ rel: string; href: string }>;
    }>("/v2/checkout/orders", {
      method: "POST",
      body
    });

    const checkoutUrl = extractApprovalLink(order.links);

    return {
      gateway: "PAYPAL",
      transactionId: input.transactionId,
      gatewayPaymentIntentId: order.id,
      checkoutUrl,
      status: resolvePayPalOrderStatus(order.status)
    };
  }

  async getPaymentStatus(orderId: string): Promise<PaymentStatusResult> {
    const order = await paypalRequest<{
      id: string;
      status: string;
      purchase_units?: Array<{
        payments?: {
          captures?: Array<{ id: string; status: string }>;
        };
      }>;
    }>(`/v2/checkout/orders/${orderId}`);

    const capture = order.purchase_units?.[0]?.payments?.captures?.[0];

    const status = capture
      ? resolvePayPalCaptureStatus(capture.status)
      : resolvePayPalOrderStatus(order.status);

    return {
      status,
      gatewayTransactionId: capture?.id,
      raw: order
    };
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundResult> {
    const captureId = input.gatewayTransactionId;
    if (!captureId) {
      throw new Error("PayPal refund requires capture ID (gatewayTransactionId).");
    }

    const amountValue = (input.amount / 100).toFixed(2);
    const body = {
      amount: {
        value: amountValue,
        currency_code: "CAD"
      },
      note_to_payer: input.reason?.slice(0, 255) || "Refund processed by MOK Image admin",
      invoice_id: input.transactionId
    };

    const refund = await paypalRequest<{
      id: string;
      status: string;
      amount: { value: string; currency_code: string };
    }>(`/v2/payments/captures/${captureId}/refund`, {
      method: "POST",
      body,
      idempotencyKey: `refund-${input.transactionId}-${input.amount}`
    });

    const refundAmountCents = Math.round(parseFloat(refund.amount.value) * 100);
    return {
      gatewayRefundId: refund.id,
      status:
        refund.status.toUpperCase() === "FAILED"
          ? "FAILED"
          : refund.status.toUpperCase() === "PENDING"
            ? "PENDING"
            : "SUCCEEDED",
      amount: refundAmountCents,
      currency: refund.amount.currency_code.toUpperCase()
    };
  }

  async verifyWebhook(payload: string, signatureHeader: string): Promise<GatewayWebhookEvent> {
    if (!env.PAYPAL_WEBHOOK_ID) {
      throw new Error("PayPal webhook credentials are not configured.");
    }

    const skipVerification =
      env.PAYPAL_ENVIRONMENT === "sandbox" || !env.PAYPAL_WEBHOOK_SECRET;

    if (!skipVerification) {
      const parsedSignature = parseTransmissionSig(signatureHeader);
      const expected = `${parsedSignature.auth_algo};${parsedSignature.cert_url};${env.PAYPAL_WEBHOOK_ID};${
        parsedSignature.transmission_id
      };${parsedSignature.transmission_time};${sha256(payload)}`;

      let verified = false;
      try {
        verified = crypto
          .createVerify("SHA256")
          .update(expected)
          .verify(await fetchCertPem(parsedSignature.cert_url), parsedSignature.transmission_sig, "base64");
      } catch {
        verified = false;
      }

      if (!verified) {
        throw new Error("PayPal webhook signature verification failed.");
      }
    }

    const event = JSON.parse(payload) as {
      id: string;
      event_type: string;
      create_time?: string;
      resource: unknown;
    };

    return {
      gateway: "PAYPAL",
      eventId: event.id,
      eventType: event.event_type,
      payload: event.resource,
      occurredAt: event.create_time ? new Date(event.create_time) : undefined
    };
  }
}

function parseTransmissionSig(header: string) {
  const parts = header
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean);
  const kv: Record<string, string> = {};
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim().replace(/^"|"$/g, "");
    kv[key] = value;
  }
  if (!kv.auth_algo || !kv.cert_url || !kv.transmission_id || !kv.transmission_sig || !kv.transmission_time) {
    throw new Error("Incomplete PayPal transmission signature headers.");
  }
  return kv as {
    auth_algo: string;
    cert_url: string;
    transmission_id: string;
    transmission_sig: string;
    transmission_time: string;
  };
}

function sha256(input: string): string {
  return crypto.createHash("sha256").update(input, "utf8").digest("hex");
}

const certCache = new Map<string, string>();
async function fetchCertPem(url: string): Promise<string> {
  if (certCache.has(url)) return certCache.get(url)!;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch PayPal cert: ${res.status}`);
  const text = await res.text();
  certCache.set(url, text);
  return text;
}
