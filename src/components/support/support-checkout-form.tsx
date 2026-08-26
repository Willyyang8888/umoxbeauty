"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import type { PaymentGatewayName } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import {
  SERVICE_SKU_AMOUNT_CENTS,
  SERVICE_SKU_LABEL,
  type ServiceSku,
  skuFromAmount
} from "@/features/support/schema";

type SupportCheckoutFormProps = {
  presetAmounts: number[];
  initialGateway: PaymentGatewayName;
  minAmountCents: number;
  maxAmountCents: number;
};

type CheckoutResponse = {
  reference: string;
  gateway: "STRIPE" | "MONERIS" | "PAYPAL";
  clientSecret?: string;
  checkoutUrl?: string;
  stripePublishableKey?: string;
  amountCents?: number;
  currency?: string;
  error?: string;
};

const formatCad = (cents: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(cents / 100);

const SKU_ORDER: ServiceSku[] = [
  "STARTER_GUIDE_10",
  "PERSONALIZED_REPORT_25",
  "PREMIUM_CONSULTATION_50"
];

const SKU_SHORT_BLURB: Record<ServiceSku, string> = {
  STARTER_GUIDE_10: "Quick personalized guide with practical tips and recommendations.",
  PERSONALIZED_REPORT_25:
    "A more detailed personalized beauty report based on your preferences and goals.",
  PREMIUM_CONSULTATION_50:
    "Our most detailed service, combining AI-assisted analysis with customized recommendations."
};

function CardPaymentStep(props: {
  clientSecret: string;
  reference: string;
  displayAmount: string;
  serviceName: string;
  formData: { donorName: string; donorEmail: string };
  onBack: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [payingNow, setPayingNow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) {
      setError("Stripe is loading. Please wait a moment.");
      return;
    }
    setPayingNow(true);
    setError(null);

    const submitTimeout = window.setTimeout(() => {
      window.location.href = `/support/${props.reference}/processing?gw=stripe&status=pending`;
    }, 20_000);

    try {
      await elements.submit();
      const billingDetails = {
        name: props.formData.donorName.trim() || "Customer",
        email: props.formData.donorEmail.trim() || undefined,
        phone: "",
        address: {
          country: "CA",
          postal_code: "",
          line1: "",
          city: "",
          state: ""
        }
      };
      const { error: confirmErr, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url:
            window.location.origin + `/support/${props.reference}/processing?gw=stripe`,
          payment_method_data: {
            billing_details: billingDetails
          }
        },
        redirect: "if_required"
      });
      window.clearTimeout(submitTimeout);
      if (confirmErr) throw confirmErr;
      const status = paymentIntent?.status;
      if (status === "succeeded" || status === "processing" || status === "requires_action") {
        window.location.href = `/support/${props.reference}/processing?gw=stripe&status=${status}`;
        return;
      }
      if (status === "requires_payment_method") {
        setError(
          "Payment was not approved. Please check your card details or try another card."
        );
        return;
      }
      window.location.href = `/support/${props.reference}/processing?gw=stripe&status=${status ?? "pending"}`;
    } catch (err) {
      window.clearTimeout(submitTimeout);
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === "string"
            ? err
            : "Card payment was not approved. Please check your card details and try again.";
      setError(msg);
    } finally {
      setPayingNow(false);
    }
  }

  return (
    <form onSubmit={handlePay} className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-xl font-semibold">Enter your card details</h3>
        <p className="text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
            Secure processing
          </span>{" "}
          Your card is processed through Stripe. Card data never touches Umox servers.
        </p>
      </div>

      <div className="rounded-2xl border border-black/10 bg-white p-5">
        <PaymentElement
          options={{
            layout: "tabs",
            wallets: { link: "never", applePay: "auto", googlePay: "auto" },
            fields: {
              billingDetails: {
                name: "never",
                email: "never",
                phone: "never",
                address: {
                  country: "never",
                  postalCode: "never"
                }
              }
            },
            defaultValues: {
              billingDetails: {
                name: props.formData.donorName || undefined,
                email: props.formData.donorEmail || undefined
              }
            }
          }}
        />
      </div>

      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-black/10 bg-black/[0.02] p-4 sm:flex-row sm:items-center">
        <div className="text-sm text-muted-foreground">
          <div className="text-xs uppercase tracking-wide">Order</div>
          <div className="text-base font-semibold text-foreground">{props.serviceName}</div>
          <div className="mt-1 text-lg font-semibold text-foreground">{props.displayAmount}</div>
        </div>
        <div className="flex flex-col gap-2 sm:items-end">
          {props.formData.donorName && (
            <div className="text-xs text-muted-foreground">
              {props.formData.donorName} · {props.formData.donorEmail || "No email provided"}
            </div>
          )}
          <Button
            type="button"
            variant="ghost"
            onClick={props.onBack}
            disabled={payingNow}
          >
            ← Back
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <Button
        type="submit"
        className="h-14 w-full rounded-2xl text-base font-semibold"
        disabled={!stripe || !elements || payingNow}
      >
        {payingNow ? (
          <span className="flex items-center gap-2">
            <svg
              className="h-5 w-5 animate-spin text-white"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing…
          </span>
        ) : (
          `Pay ${props.displayAmount}`
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        One-time payment · CAD · PCI compliant · Stripe secure
      </p>
    </form>
  );
}

export function SupportCheckoutForm({
  presetAmounts,
  minAmountCents,
  maxAmountCents
}: SupportCheckoutFormProps) {
  const [selectedSku, setSelectedSku] = useState<ServiceSku>("PERSONALIZED_REPORT_25");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    donorName: "",
    donorEmail: "",
    isAnonymous: false,
    message: "",
    termsAccepted: false
  });

  const [step, setStep] = useState<1 | 2>(1);
  const [checkoutConfig, setCheckoutConfig] = useState<{
    reference: string;
    clientSecret: string;
    publishableKey: string;
    currency: string;
  } | null>(null);

  const amount = useMemo(
    () => SERVICE_SKU_AMOUNT_CENTS[selectedSku],
    [selectedSku]
  );
  const displayAmount = useMemo(() => formatCad(amount), [amount]);
  const serviceName = SERVICE_SKU_LABEL[selectedSku];
  const minAmountDollars = Math.ceil(minAmountCents / 100);
  const maxAmountDollars = Math.floor(maxAmountCents / 100);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const skuParam = params.get("sku");
    if (
      skuParam &&
      Object.prototype.hasOwnProperty.call(SERVICE_SKU_AMOUNT_CENTS, skuParam)
    ) {
      setSelectedSku(skuParam as ServiceSku);
    } else if (presetAmounts.length > 0) {
      const defaultSku = skuFromAmount(presetAmounts[1] ?? presetAmounts[0] ?? 2500);
      if (defaultSku) setSelectedSku(defaultSku);
    }
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ sku: ServiceSku; amount: number }>).detail;
      if (detail?.sku && Object.prototype.hasOwnProperty.call(SERVICE_SKU_AMOUNT_CENTS, detail.sku)) {
        setSelectedSku(detail.sku);
      }
    };
    window.addEventListener("umox:select-sku", handler);
    return () => window.removeEventListener("umox:select-sku", handler);
  }, [presetAmounts]);

  function updateForm<K extends keyof typeof formData>(key: K, value: (typeof formData)[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  function validateStep1(): string | null {
    if (!SERVICE_SKU_AMOUNT_CENTS[selectedSku]) {
      return "Please select a service.";
    }
    if (amount < minAmountCents || amount > maxAmountCents) {
      return `Service must be between $${minAmountDollars} and $${maxAmountDollars} CAD.`;
    }
    if (!formData.termsAccepted) {
      return "You must agree to the payment terms.";
    }
    return null;
  }

  async function handleContinueToPayment(e: React.FormEvent) {
    e.preventDefault();
    const errorMsg = validateStep1();
    if (errorMsg) {
      setError(errorMsg);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const body: Record<string, unknown> = {
        amount,
        currency: "CAD",
        donorName: formData.donorName,
        donorEmail: formData.donorEmail,
        isAnonymous: false,
        message: formData.message,
        termsAccepted: true,
        preferredGateway: "STRIPE",
        serviceSku: selectedSku
      };
      const res = await fetch("/api/support/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const payload = (await res.json()) as CheckoutResponse;
      if (!res.ok || payload.error) {
        throw new Error(payload.error ?? `Checkout failed (HTTP ${res.status})`);
      }
      if (payload.clientSecret && payload.stripePublishableKey) {
        setCheckoutConfig({
          reference: payload.reference,
          clientSecret: payload.clientSecret,
          publishableKey: payload.stripePublishableKey,
          currency: payload.currency ?? "cad"
        });
        setError(null);
        setStep(2);
      } else if (payload.checkoutUrl) {
        window.location.href = payload.checkoutUrl;
      } else {
        throw new Error("No payment details returned from checkout.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start payment. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (step === 2 && checkoutConfig) {
    const stripePromise = loadStripe(checkoutConfig.publishableKey);
    return (
      <Card className="p-8">
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret: checkoutConfig.clientSecret,
            appearance: {
              theme: "stripe",
              variables: {
                colorPrimary: "#111827",
                borderRadius: "16px",
                fontFamily:
                  "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
              }
            }
          }}
        >
          <CardPaymentStep
            clientSecret={checkoutConfig.clientSecret}
            reference={checkoutConfig.reference}
            displayAmount={displayAmount}
            serviceName={serviceName}
            formData={{ donorName: formData.donorName, donorEmail: formData.donorEmail }}
            onBack={() => {
              setStep(1);
              setCheckoutConfig(null);
              setError(null);
            }}
          />
        </Elements>
      </Card>
    );
  }

  return (
    <Card className="p-8" id="service-form-card">
      <form onSubmit={handleContinueToPayment} className="space-y-6">
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Choose a service
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {SKU_ORDER.map((sku) => {
              const cents = SERVICE_SKU_AMOUNT_CENTS[sku];
              const selected = selectedSku === sku;
              return (
                <button
                  key={sku}
                  type="button"
                  onClick={() => setSelectedSku(sku)}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-brand bg-brand/10 ring-2 ring-brand/30"
                      : "border-black/10 hover:border-black/20"
                  }`}
                >
                  <span className="text-sm font-semibold text-foreground">
                    {SERVICE_SKU_LABEL[sku]}
                  </span>
                  <span className="mt-1 text-lg font-bold text-brand">{formatCad(cents)}</span>
                  <span className="mt-2 text-xs leading-5 text-muted-foreground">
                    {SKU_SHORT_BLURB[sku]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-5 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            One-time purchase
          </span>
          <p className="mt-3 leading-6">
            {serviceName} · {formatCad(amount)} CAD · Digital delivery to the email you provide
            below.
          </p>
        </div>

        <div className="space-y-4 rounded-2xl border border-black/10 bg-black/[0.02] p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Full name
              </label>
              <Input
                id="donorName"
                placeholder="Jane Doe"
                autoComplete="name"
                value={formData.donorName}
                onChange={(e) => updateForm("donorName", e.target.value)}
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Email address
              </label>
              <Input
                id="donorEmail"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={formData.donorEmail}
                onChange={(e) => updateForm("donorEmail", e.target.value)}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Your order confirmation and service delivery will be sent here.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Additional notes
            </label>
            <Textarea
              id="message"
              rows={3}
              placeholder="Any details you'd like us to know before we prepare your service."
              value={formData.message}
              onChange={(e) => updateForm("message", e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-start gap-2">
          <input
            id="termsAccepted"
            type="checkbox"
            className="mt-1 h-4 w-4 cursor-pointer rounded border-black/20 accent-brand"
            checked={formData.termsAccepted}
            onChange={(e) => updateForm("termsAccepted", e.target.checked)}
            aria-invalid={!!error && error === "You must agree to the payment terms."}
          />
          <label
            htmlFor="termsAccepted"
            className="cursor-pointer select-none text-sm leading-6 text-foreground"
          >
            I understand this is a one-time payment in CAD for a digital beauty service and agree
            to the{" "}
            <a
              className="underline underline-offset-2 hover:text-brand"
              href="/legal/payment-terms"
              target="_blank"
              rel="noreferrer"
            >
              payment terms
            </a>
            .
          </label>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <Button
          type="submit"
          className="h-14 w-full rounded-2xl text-base font-semibold"
          disabled={busy}
        >
          {busy ? (
            <span className="flex items-center gap-2">
              <svg
                className="h-5 w-5 animate-spin text-white"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Preparing secure payment…
            </span>
          ) : (
            `Continue to secure payment · ${displayAmount}`
          )}
        </Button>
      </form>
    </Card>
  );
}
