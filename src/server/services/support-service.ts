import {
  PaymentGatewayName,
  SupportTransactionStatus,
  WebhookProcessingStatus
} from "@prisma/client";
import crypto from "node:crypto";

import {
  createPaymentGateway,
  getGatewaySummary,
  resolveCheckoutGateway
} from "@/features/payments/payment-gateway-factory";
import { buildIdempotencyKey, generatePublicReference } from "@/lib/ids";
import { prisma } from "@/lib/prisma";
import { dispatchReceipt } from "@/lib/receipt";
import {
  canTransitionStatus,
  resolvePayPalCaptureStatus,
  resolvePayPalOrderStatus,
  resolveStripeStatus
} from "@/lib/transaction-status";
import {
  minAmountCents,
  maxAmountCents,
  validateAmount,
  resolveOfficialPackage,
  SERVICE_SKU_LABEL
} from "@/features/support/schema";
import { env } from "@/lib/env";

type CheckoutInput = {
  amount: number;
  currency: "CAD";
  donorName: string;
  donorEmail: string;
  isAnonymous: boolean;
  message?: string;
  preferredGateway?: PaymentGatewayName;
  serviceSku?: string;
  packageId?: string;
  isFreePreview?: boolean;
  projectBrief?: any;
};

async function getGatewayAmountBounds(): Promise<{ min: number; max: number }> {
  return { min: minAmountCents, max: maxAmountCents };
}

export async function createCheckoutSession(input: CheckoutInput) {
  const { min: minAllowed, max: maxAllowed } = await getGatewayAmountBounds();

  let finalAmount = input.amount;
  let resolvedPackage: ReturnType<typeof resolveOfficialPackage> = null;
  const packageIdOrSku = input.packageId || input.serviceSku;

  if (packageIdOrSku) {
    resolvedPackage = resolveOfficialPackage(packageIdOrSku);
    if (resolvedPackage) {
      finalAmount = resolvedPackage.priceCents;
    }
  }

  if (!validateAmount(finalAmount) || finalAmount < minAllowed || finalAmount > maxAllowed) {
    const formatCad = (cents: number) =>
      new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(cents / 100);
    throw new Error(
      `Service purchase amount must be between ${formatCad(minAllowed)} and ${formatCad(maxAllowed)}.`
    );
  }

  const sessionReference = generatePublicReference("SUP");
  const transactionReference = generatePublicReference("TRX");

  const normalizedName = input.donorName.trim() || "Customer";
  const normalizedEmail = input.donorEmail.trim();
  const normalizedSku = resolvedPackage?.sku || input.serviceSku || undefined;
  const normalizedPackageId = resolvedPackage?.sku || input.packageId || undefined;
  const packageName = normalizedPackageId && SERVICE_SKU_LABEL[normalizedPackageId as keyof typeof SERVICE_SKU_LABEL]
    ? SERVICE_SKU_LABEL[normalizedPackageId as keyof typeof SERVICE_SKU_LABEL]
    : undefined;
  const isFree = finalAmount === 0 || !!input.isFreePreview;

  const commonMetadata = {
    serviceSku: normalizedSku,
    packageId: normalizedPackageId,
    packageName: packageName,
    projectType: "ai_product_photography",
    projectBrief: input.projectBrief || null,
    channel: "web_checkout",
    orderType: "ai_product_photography"
  };

  const session = await prisma.supportSession.create({
    data: {
      publicReference: sessionReference,
      paymentLabel: "PROJECT_ORDER",
      requestedAmount: finalAmount,
      currency: input.currency,
      donorName: normalizedName,
      donorEmail: normalizedEmail,
      isAnonymous: input.isAnonymous || !normalizedEmail,
      message: input.message,
      status: isFree ? SupportTransactionStatus.SUCCEEDED : SupportTransactionStatus.CREATED,
      metadata: commonMetadata
    }
  });

  const transaction = await prisma.supportTransaction.create({
    data: {
      sessionId: session.id,
      publicReference: transactionReference,
      gateway: isFree ? PaymentGatewayName.STRIPE : PaymentGatewayName.STRIPE,
      amount: finalAmount,
      currency: input.currency,
      status: isFree ? SupportTransactionStatus.SUCCEEDED : SupportTransactionStatus.CREATED,
      paymentType: "PROJECT_ORDER",
      donorName: normalizedName,
      donorEmail: normalizedEmail,
      isAnonymous: input.isAnonymous || !normalizedEmail,
      message: input.message,
      paidAt: isFree ? new Date() : undefined,
      metadata: commonMetadata
    }
  });

  if (isFree) {
    await prisma.supportSession.update({
      where: { id: session.id },
      data: {
        successfulTransaction: transaction.id
      }
    });

    await dispatchReceipt(transaction.id);

    return {
      reference: transaction.publicReference,
      transactionId: transaction.id,
      gateway: PaymentGatewayName.STRIPE,
      clientSecret: undefined,
      checkoutUrl: undefined,
      stripePublishableKey: env.STRIPE_PUBLISHABLE_KEY ?? "",
      amountCents: finalAmount,
      currency: input.currency,
      status: SupportTransactionStatus.SUCCEEDED,
      donorName: normalizedName,
      donorEmail: normalizedEmail,
      isFreePreview: true
    };
  }

  const selectedGateway = await resolveCheckoutGateway(input.preferredGateway);
  const gateway = await createPaymentGateway(selectedGateway);

  const baseUrl = env.APP_URL ?? env.NEXTAUTH_URL ?? "http://localhost:3000";
  const result = await gateway.createPayment({
    transactionId: transaction.id,
    publicReference: transaction.publicReference,
    amount: finalAmount,
    currency: input.currency,
    donorEmail: normalizedEmail,
    donorName: normalizedName,
    returnUrl: `${baseUrl}/support/${transaction.publicReference}/processing`
  });

  await prisma.paymentAttempt.create({
    data: {
      transactionId: transaction.id,
      gateway: selectedGateway,
      status: result.status,
      idempotencyKey: buildIdempotencyKey(sessionReference, selectedGateway),
      clientToken: result.clientSecret ?? result.checkoutUrl
    }
  });

  await prisma.supportTransaction.update({
    where: { id: transaction.id },
    data: {
      gateway: selectedGateway,
      gatewayPaymentIntentId: result.gatewayPaymentIntentId,
      gatewayTransactionId: result.gatewayTransactionId,
      status: result.status
    }
  });

  await prisma.supportSession.update({
    where: { id: session.id },
    data: { status: result.status }
  });

  return {
    reference: transaction.publicReference,
    transactionId: transaction.id,
    gateway: result.gateway,
    clientSecret: result.clientSecret,
    checkoutUrl: result.checkoutUrl,
    stripePublishableKey: env.STRIPE_PUBLISHABLE_KEY ?? "",
    amountCents: finalAmount,
    currency: input.currency,
    status: result.status,
    donorName: normalizedName,
    donorEmail: normalizedEmail
  };
}

export async function getSupportPageGatewayOptions() {
  const [summary, bounds] = await Promise.all([
    getGatewaySummary(),
    getGatewayAmountBounds()
  ]);

  return {
    defaultGateway: summary.defaultGateway,
    enabledGateways: summary.enabledGateways,
    stripeEnabled: summary.stripeEnabled,
    monerisEnabled: summary.monerisEnabled,
    paypalEnabled: summary.paypalEnabled,
    minAmountCents: bounds.min,
    maxAmountCents: bounds.max
  };
}

export async function getPublicTransaction(reference: string) {
  return prisma.supportTransaction.findUnique({
    where: { publicReference: reference },
    include: {
      receiptDispatches: true
    }
  });
}

export async function handleStripeWebhookEvent(event: {
  eventId: string;
  eventType: string;
  payload: Record<string, unknown>;
}) {
  const payloadHash = crypto.createHash("sha256").update(JSON.stringify(event.payload)).digest("hex");

  const { transactionId, paymentIntentId } = extractStripeIdentifiers(event.eventType, event.payload);

  const existing = await prisma.webhookEvent.findUnique({
    where: { gatewayEventId: event.eventId }
  });

  if (existing) {
    return { duplicated: true };
  }

  const transaction = transactionId
    ? await prisma.supportTransaction.findUnique({
        where: { id: transactionId }
      })
    : paymentIntentId
      ? await prisma.supportTransaction.findFirst({
          where: { gatewayPaymentIntentId: paymentIntentId }
        })
      : null;

  await prisma.webhookEvent.create({
    data: {
      transactionId: transaction?.id,
      gateway: PaymentGatewayName.STRIPE,
      gatewayEventId: event.eventId,
      eventType: event.eventType,
      payloadHash,
      processingStatus: WebhookProcessingStatus.RECEIVED
    }
  });

  if (!transaction) {
    await prisma.webhookEvent.update({
      where: { gatewayEventId: event.eventId },
      data: {
        processingStatus: WebhookProcessingStatus.FAILED,
        errorMessage: "Transaction not found",
        processedAt: new Date()
      }
    });

    return { duplicated: false, updated: false };
  }

  const nextGatewayTxId =
    !transaction.gatewayTransactionId && event.eventType === "checkout.session.completed"
      ? extractChargeIdFromCheckout(event.payload)
      : transaction.gatewayTransactionId;

  const objectStatus = typeof event.payload.status === "string" ? event.payload.status : "processing";
  const nextStatus =
    event.eventType === "charge.refunded"
      ? SupportTransactionStatus.REFUNDED
      : event.eventType === "charge.dispute.created"
        ? SupportTransactionStatus.DISPUTED
        : event.eventType === "checkout.session.completed" ||
            event.eventType === "checkout.session.async_payment_succeeded"
          ? SupportTransactionStatus.SUCCEEDED
          : event.eventType === "checkout.session.async_payment_failed"
            ? SupportTransactionStatus.FAILED
            : event.eventType === "checkout.session.expired"
              ? SupportTransactionStatus.CANCELED
              : resolveStripeStatus(objectStatus);

  const updateAllowed = canTransitionStatus(transaction.status, nextStatus);

  if (updateAllowed) {
    await prisma.supportTransaction.update({
      where: { id: transaction.id },
      data: {
        status: nextStatus,
        gatewayPaymentIntentId: paymentIntentId ?? transaction.gatewayPaymentIntentId,
        gatewayTransactionId: nextGatewayTxId ?? transaction.gatewayTransactionId,
        paidAt: nextStatus === SupportTransactionStatus.SUCCEEDED ? new Date() : transaction.paidAt,
        failureMessage: nextStatus === SupportTransactionStatus.FAILED ? "Payment failed" : transaction.failureMessage
      }
    });

    await prisma.supportSession.update({
      where: { id: transaction.sessionId },
      data: {
        status: nextStatus,
        successfulTransaction:
          nextStatus === SupportTransactionStatus.SUCCEEDED ? transaction.id : undefined
      }
    });

    if (nextStatus === SupportTransactionStatus.SUCCEEDED) {
      await dispatchReceipt(transaction.id);
    }
  }

  await prisma.webhookEvent.update({
    where: { gatewayEventId: event.eventId },
    data: {
      processingStatus: updateAllowed ? WebhookProcessingStatus.PROCESSED : WebhookProcessingStatus.SKIPPED_DUPLICATE,
      processedAt: new Date()
    }
  });

  return { duplicated: false, updated: updateAllowed };
}

function extractStripeIdentifiers(eventType: string, payload: Record<string, unknown>) {
  let transactionId: string | undefined;
  let paymentIntentId: string | undefined;

  if (eventType.startsWith("checkout.session.")) {
    transactionId = typeof payload.client_reference_id === "string" ? payload.client_reference_id : undefined;
    paymentIntentId =
      typeof payload.payment_intent === "string" ? payload.payment_intent : undefined;
  } else {
    paymentIntentId =
      typeof payload.payment_intent === "string"
        ? payload.payment_intent
        : typeof payload.id === "string" && String(payload.id).startsWith("pi_")
          ? payload.id
          : undefined;
  }

  return { transactionId, paymentIntentId };
}

function extractChargeIdFromCheckout(payload: Record<string, unknown>): string | undefined {
  const setupDetails = payload.setup_intent as unknown | undefined;
  return undefined;
}

export async function handlePayPalWebhookEvent(event: {
  eventId: string;
  eventType: string;
  payload: Record<string, unknown>;
}) {
  const payloadHash = crypto.createHash("sha256").update(JSON.stringify(event.payload)).digest("hex");

  const existing = await prisma.webhookEvent.findUnique({
    where: { gatewayEventId: event.eventId }
  });

  if (existing) {
    return { duplicated: true };
  }

  const { customId, captureId, orderId } = extractPayPalIdentifiers(event.payload);

  const transaction = customId
    ? await prisma.supportTransaction.findUnique({
        where: { id: customId }
      })
    : orderId
      ? await prisma.supportTransaction.findFirst({
          where: { gatewayPaymentIntentId: orderId }
        })
      : captureId
        ? await prisma.supportTransaction.findFirst({
            where: { gatewayTransactionId: captureId }
          })
        : null;

  await prisma.webhookEvent.create({
    data: {
      transactionId: transaction?.id,
      gateway: PaymentGatewayName.PAYPAL,
      gatewayEventId: event.eventId,
      eventType: event.eventType,
      payloadHash,
      processingStatus: WebhookProcessingStatus.RECEIVED
    }
  });

  if (!transaction) {
    await prisma.webhookEvent.update({
      where: { gatewayEventId: event.eventId },
      data: {
        processingStatus: WebhookProcessingStatus.FAILED,
        errorMessage: "Transaction not found",
        processedAt: new Date()
      }
    });
    return { duplicated: false, updated: false };
  }

  const nextStatus = resolvePayPalWebhookStatus(event.eventType, event.payload);
  const updateAllowed = canTransitionStatus(transaction.status, nextStatus);

  const eventCaptureId = extractCaptureIdFromPayload(event.payload);
  const nextGatewayTxId =
    eventCaptureId && !transaction.gatewayTransactionId
      ? eventCaptureId
      : transaction.gatewayTransactionId;

  if (updateAllowed) {
    await prisma.supportTransaction.update({
      where: { id: transaction.id },
      data: {
        status: nextStatus,
        gatewayTransactionId: nextGatewayTxId,
        paidAt: nextStatus === SupportTransactionStatus.SUCCEEDED ? new Date() : transaction.paidAt,
        failureMessage:
          nextStatus === SupportTransactionStatus.FAILED
            ? extractPayPalFailureReason(event.payload)
            : transaction.failureMessage
      }
    });

    await prisma.supportSession.update({
      where: { id: transaction.sessionId },
      data: {
        status: nextStatus,
        successfulTransaction:
          nextStatus === SupportTransactionStatus.SUCCEEDED ? transaction.id : undefined
      }
    });

    if (nextStatus === SupportTransactionStatus.SUCCEEDED) {
      await dispatchReceipt(transaction.id);
    }
  }

  await prisma.webhookEvent.update({
    where: { gatewayEventId: event.eventId },
    data: {
      processingStatus: updateAllowed ? WebhookProcessingStatus.PROCESSED : WebhookProcessingStatus.SKIPPED_DUPLICATE,
      processedAt: new Date()
    }
  });

  return { duplicated: false, updated: updateAllowed };
}

function extractPayPalIdentifiers(resource: Record<string, unknown>) {
  const customId = typeof resource.custom_id === "string" ? resource.custom_id : undefined;
  const orderId = typeof resource.id === "string" && looksLikeOrderId(resource.id, resource)
    ? resource.id
    : undefined;
  const captureId = extractCaptureIdFromPayload(resource);
  return { customId, orderId, captureId };
}

function looksLikeOrderId(id: string, resource: Record<string, unknown>): boolean {
  if (resource.intent) return true;
  if (resource.status && ["CREATED", "SAVED", "APPROVED", "COMPLETED", "VOIDED"].includes(String(resource.status))) {
    return true;
  }
  return /^[A-Z0-9]{8,}$/.test(id);
}

function extractCaptureIdFromPayload(resource: Record<string, unknown>): string | undefined {
  if (resource.id && String(resource.id).startsWith("8")) {
    return resource.id as string;
  }
  if (Array.isArray(resource.captures) && resource.captures.length > 0) {
    const first = resource.captures[0] as Record<string, unknown> | undefined;
    if (first && typeof first.id === "string") return first.id;
  }
  const purchaseUnits = resource.purchase_units as Array<Record<string, unknown>> | undefined;
  const payments = purchaseUnits?.[0]?.payments as Record<string, unknown> | undefined;
  const captures = payments?.captures as Array<Record<string, unknown>> | undefined;
  if (captures && captures[0] && typeof captures[0].id === "string") {
    return captures[0].id as string;
  }
  return undefined;
}

function resolvePayPalWebhookStatus(eventType: string, payload: Record<string, unknown>): SupportTransactionStatus {
  const status = typeof payload.status === "string" ? payload.status : undefined;

  switch (eventType) {
    case "CHECKOUT.ORDER.APPROVED":
    case "CHECKOUT.ORDER.COMPLETED":
      return SupportTransactionStatus.SUCCEEDED;
    case "CHECKOUT.ORDER.PROCESSING":
      return SupportTransactionStatus.PROCESSING;
    case "CHECKOUT.ORDER.VOIDED":
    case "CHECKOUT.PAYMENT-APPROVAL.REVERSED":
      return SupportTransactionStatus.CANCELED;
    case "PAYMENT.CAPTURE.COMPLETED":
      return SupportTransactionStatus.SUCCEEDED;
    case "PAYMENT.CAPTURE.PENDING":
    case "PAYMENT.CAPTURE.IN_PROGRESS":
      return SupportTransactionStatus.PROCESSING;
    case "PAYMENT.CAPTURE.DENIED":
    case "PAYMENT.CAPTURE.FAILED":
    case "PAYMENT.CAPTURE.EXPIRED":
      return SupportTransactionStatus.FAILED;
    case "PAYMENT.CAPTURE.REFUNDED":
      return SupportTransactionStatus.REFUNDED;
    case "PAYMENT.CAPTURE.REVERSED":
      return SupportTransactionStatus.REFUNDED;
    case "CUSTOMER.DISPUTE.CREATED":
    case "DISPUTE.CREATED":
      return SupportTransactionStatus.DISPUTED;
    default:
      return status
        ? status.startsWith("CAPTURE.")
          ? resolvePayPalCaptureStatus(status.replace(/^CAPTURE\./, ""))
          : resolvePayPalOrderStatus(status)
        : SupportTransactionStatus.PROCESSING;
  }
}

function extractPayPalFailureReason(resource: Record<string, unknown>): string | undefined {
  const statusDetails = resource.status_details as Record<string, unknown> | undefined;
  if (statusDetails) {
    const reason = statusDetails.reason ?? statusDetails.reason_code ?? statusDetails.status;
    if (reason) return String(reason);
  }
  if (typeof resource.failure_reason === "string") return resource.failure_reason;
  return undefined;
}

export async function completeMonerisTestPayment(
  reference: string,
  result: "SUCCEEDED" | "FAILED" | "CANCELED"
) {
  const transaction = await prisma.supportTransaction.findUnique({
    where: { publicReference: reference }
  });

  if (!transaction || transaction.gateway !== PaymentGatewayName.MONERIS) {
    throw new Error("Moneris test transaction not found.");
  }

  const gatewayEventId = `moneris-test:${reference}:${result}`;
  const existing = await prisma.webhookEvent.findUnique({
    where: { gatewayEventId }
  });

  if (!existing) {
    const payload = { reference, result, gateway: "MONERIS_TEST" };
    const payloadHash = crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");

    await prisma.webhookEvent.create({
      data: {
        transactionId: transaction.id,
        gateway: PaymentGatewayName.MONERIS,
        gatewayEventId,
        eventType: `moneris.test.${result.toLowerCase()}`,
        payloadHash,
        processingStatus: WebhookProcessingStatus.RECEIVED
      }
    });
  }

  const nextStatus =
    result === "SUCCEEDED"
      ? SupportTransactionStatus.SUCCEEDED
      : result === "CANCELED"
        ? SupportTransactionStatus.CANCELED
        : SupportTransactionStatus.FAILED;

  if (canTransitionStatus(transaction.status, nextStatus)) {
    await prisma.supportTransaction.update({
      where: { id: transaction.id },
      data: {
        status: nextStatus,
        paidAt: nextStatus === SupportTransactionStatus.SUCCEEDED ? new Date() : transaction.paidAt,
        failureMessage:
          nextStatus === SupportTransactionStatus.FAILED ? "Moneris test payment failed." : transaction.failureMessage
      }
    });

    await prisma.supportSession.update({
      where: { id: transaction.sessionId },
      data: {
        status: nextStatus,
        successfulTransaction:
          nextStatus === SupportTransactionStatus.SUCCEEDED ? transaction.id : undefined
      }
    });

    if (nextStatus === SupportTransactionStatus.SUCCEEDED) {
      await dispatchReceipt(transaction.id);
    }
  }

  await prisma.webhookEvent.update({
    where: { gatewayEventId },
    data: {
      processingStatus: WebhookProcessingStatus.PROCESSED,
      processedAt: new Date()
    }
  });

  return nextStatus;
}
