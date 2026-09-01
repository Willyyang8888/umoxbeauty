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
import { cn } from "@/lib/utils";
import {
  SERVICE_SKU_AMOUNT_CENTS,
  SERVICE_SKU_LABEL,
  type ServiceSku,
  skuFromAmount
} from "@/features/support/schema";

type SupportCheckoutFormProps = {
  presetAmounts: number[];
  initialGateway?: PaymentGatewayName;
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

type ProjectBriefData = {
  productCategory: string;
  stylePreference: "" | "Studio" | "Lifestyle" | "Luxury" | "Minimal" | "Nature" | "Seasonal";
  aspectRatio: "" | "1:1" | "4:5" | "16:9" | "3:4";
  numberOfImages: number;
  referenceNotes: string;
  permissionConfirmed: boolean;
};

const STYLE_OPTIONS: Array<{ value: ProjectBriefData["stylePreference"]; label: string }> = [
  { value: "", label: "Select a style" },
  { value: "Studio", label: "Studio" },
  { value: "Lifestyle", label: "Lifestyle" },
  { value: "Luxury", label: "Luxury" },
  { value: "Minimal", label: "Minimal" },
  { value: "Nature", label: "Nature" },
  { value: "Seasonal", label: "Seasonal" }
];

const ASPECT_RATIO_OPTIONS: Array<{ value: ProjectBriefData["aspectRatio"]; label: string }> = [
  { value: "", label: "Select aspect ratio" },
  { value: "1:1", label: "1:1 (Square)" },
  { value: "4:5", label: "4:5 (Portrait)" },
  { value: "16:9", label: "16:9 (Landscape)" },
  { value: "3:4", label: "3:4 (Classic portrait)" }
];

const PRODUCT_CATEGORY_OPTIONS = [
  { value: "", label: "Select product category" },
  { value: "Apparel & Fashion", label: "Apparel & Fashion" },
  { value: "Beauty & Personal Care", label: "Beauty & Personal Care" },
  { value: "Electronics", label: "Electronics" },
  { value: "Food & Beverage", label: "Food & Beverage" },
  { value: "Home & Living", label: "Home & Living" },
  { value: "Jewelry & Accessories", label: "Jewelry & Accessories" },
  { value: "Health & Wellness", label: "Health & Wellness" },
  { value: "Toys & Games", label: "Toys & Games" },
  { value: "Automotive", label: "Automotive" },
  { value: "Other", label: "Other" }
];

const formatCad = (cents: number) =>
  cents === 0
    ? "Free · $0"
    : new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(cents / 100);

const SKU_ORDER: ServiceSku[] = [
  "FREE_PREVIEW_0",
  "STARTER_29",
  "GROWTH_59",
  "CAMPAIGN_99"
];

const SKU_SHORT_BLURB: Record<ServiceSku, string> = {
  FREE_PREVIEW_0: "1 watermarked low-res preview, no card required, delivery within 24 hours.",
  STARTER_29: "Up to 3 images, 2 revisions included, delivery in 2–3 business days.",
  GROWTH_59: "Up to 10 images, 3 revisions included, most popular — delivery in 1–2 business days.",
  CAMPAIGN_99: "Up to 25 images, 5 revisions included, priority 24–48h delivery."
};

function CardPaymentStep(props: {
  clientSecret: string;
  reference: string;
  displayAmount: string;
  serviceName: string;
  formData: { customerName: string; customerEmail: string };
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
        name: props.formData.customerName.trim() || "Customer",
        email: props.formData.customerEmail.trim() || undefined,
        phone: "",
        address: {
          country: "",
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
        <h3 className="text-xl font-semibold">Secure online checkout</h3>
        <p className="text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
            Secure processing
          </span>{" "}
          Secure online payments. Credit and debit card payments available.
        </p>
      </div>

      <div className="rounded-2xl border border-black/10 bg-white p-5">
        <PaymentElement
          options={{
            layout: "tabs"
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
          {props.formData.customerName && (
            <div className="text-xs text-muted-foreground">
              {props.formData.customerName} · {props.formData.customerEmail || "No email provided"}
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
        One-time payment · CAD · PCI compliant · Delivered digitally by email
      </p>
    </form>
  );
}

export function SupportCheckoutForm({
  presetAmounts,
  minAmountCents,
  maxAmountCents
}: SupportCheckoutFormProps) {
  const [selectedSku, setSelectedSku] = useState<ServiceSku>("GROWTH_59");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    message: "",
    termsAccepted: false
  });
  const [projectBrief, setProjectBrief] = useState<ProjectBriefData>({
    productCategory: "",
    stylePreference: "",
    aspectRatio: "",
    numberOfImages: 1,
    referenceNotes: "",
    permissionConfirmed: false
  });

  const [step, setStep] = useState<0 | 1 | 2>(0);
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
  const isFreePreview = selectedSku === "FREE_PREVIEW_0";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const skuParam = params.get("sku");
    if (
      skuParam &&
      Object.prototype.hasOwnProperty.call(SERVICE_SKU_AMOUNT_CENTS, skuParam)
    ) {
      setSelectedSku(skuParam as ServiceSku);
    } else if (presetAmounts.length > 0) {
      const defaultSku = skuFromAmount(presetAmounts[2] ?? presetAmounts[1] ?? presetAmounts[0] ?? 5900);
      if (defaultSku) setSelectedSku(defaultSku);
    }
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ sku: ServiceSku; amount: number }>).detail;
      if (detail?.sku && Object.prototype.hasOwnProperty.call(SERVICE_SKU_AMOUNT_CENTS, detail.sku)) {
        setSelectedSku(detail.sku);
        setStep(0);
      }
    };
    window.addEventListener("mok:select-sku", handler);
    return () => window.removeEventListener("mok:select-sku", handler);
  }, [presetAmounts]);

  function updateForm<K extends keyof typeof formData>(key: K, value: (typeof formData)[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  function updateBrief<K extends keyof ProjectBriefData>(key: K, value: ProjectBriefData[K]) {
    setProjectBrief((prev) => ({ ...prev, [key]: value }));
  }

  function getMaxImagesForSku(sku: ServiceSku): number {
    switch (sku) {
      case "FREE_PREVIEW_0": return 1;
      case "STARTER_29": return 3;
      case "GROWTH_59": return 10;
      case "CAMPAIGN_99": return 25;
    }
  }

  function validateStep0(): string | null {
    if (!projectBrief.productCategory.trim()) {
      return "Please select a product category.";
    }
    if (!projectBrief.stylePreference) {
      return "Please select a style preference.";
    }
    if (!projectBrief.aspectRatio) {
      return "Please select an aspect ratio.";
    }
    const maxImages = getMaxImagesForSku(selectedSku);
    if (projectBrief.numberOfImages < 1 || projectBrief.numberOfImages > maxImages) {
      return `Number of images must be between 1 and ${maxImages} for this package.`;
    }
    if (!projectBrief.permissionConfirmed) {
      return "You must confirm that you own or have permission to use all product photos.";
    }
    return null;
  }

  function validateStep1(): string | null {
    if (!SERVICE_SKU_AMOUNT_CENTS[selectedSku] && selectedSku !== "FREE_PREVIEW_0") {
      return "Please select a package.";
    }
    if (amount < minAmountCents || amount > maxAmountCents) {
      return `Package must be between $${minAmountDollars} and $${maxAmountDollars} CAD.`;
    }
    if (!formData.customerName.trim()) {
      return "Please enter your full name.";
    }
    if (!formData.customerEmail.trim()) {
      return "Please enter your email address.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.customerEmail.trim())) {
      return "Please enter a valid email address.";
    }
    if (!formData.termsAccepted) {
      return "You must agree to the refund and revision policies.";
    }
    return null;
  }

  function handleContinueFromBrief(e: React.FormEvent) {
    e.preventDefault();
    const errorMsg = validateStep0();
    if (errorMsg) {
      setError(errorMsg);
      return;
    }
    setError(null);
    setStep(1);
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
      const projectBriefPayload = {
        productCategory: projectBrief.productCategory,
        stylePreference: projectBrief.stylePreference,
        aspectRatio: projectBrief.aspectRatio,
        numberOfImages: projectBrief.numberOfImages,
        referenceNotes: projectBrief.referenceNotes,
        permissionConfirmed: true
      };

      if (isFreePreview) {
        const body: Record<string, unknown> = {
          amount: 0,
          currency: "CAD",
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          isFreePreview: true,
          message: formData.message,
          termsAccepted: true,
          serviceSku: selectedSku,
          projectBrief: projectBriefPayload
        };
        const res = await fetch("/api/support/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        const payload = (await res.json()) as CheckoutResponse & { reference: string };
        if (!res.ok || payload.error) {
          throw new Error(payload.error ?? `Checkout failed (HTTP ${res.status})`);
        }
        window.location.href = `/support/${payload.reference}/success`;
        return;
      }

      const body: Record<string, unknown> = {
        amount,
        currency: "CAD",
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        isFreePreview: false,
        message: formData.message,
        termsAccepted: true,
        preferredGateway: "STRIPE",
        serviceSku: selectedSku,
        projectBrief: projectBriefPayload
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
      setError(err instanceof Error ? err.message : "Unable to start project. Please try again.");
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
            formData={{ customerName: formData.customerName, customerEmail: formData.customerEmail }}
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

  if (step === 1) {
    return (
      <Card className="p-8" id="service-form-card">
        <form onSubmit={handleContinueToPayment} className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">
                Step 2 of 2
              </p>
              <h3 className="mt-1 text-xl font-semibold text-ink">Your details</h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setStep(0);
                setError(null);
              }}
            >
              ← Back to project brief
            </Button>
          </div>

          <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              One-time purchase
            </span>
            <p className="mt-3 leading-6">
              {serviceName} · {formatCad(amount)} · Digital delivery to the email you provide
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
                  id="customerName"
                  placeholder="Jane Doe"
                  autoComplete="name"
                  value={formData.customerName}
                  onChange={(e) => updateForm("customerName", e.target.value)}
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Email address
                </label>
                <Input
                  id="customerEmail"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={formData.customerEmail}
                  onChange={(e) => updateForm("customerEmail", e.target.value)}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Your order confirmation and project delivery will be sent here.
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
                placeholder="Any specific instructions or details for your project."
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
              aria-invalid={!!error && error === "You must agree to the refund and revision policies."}
            />
            <label
              htmlFor="termsAccepted"
              className="cursor-pointer select-none text-sm leading-6 text-foreground"
            >
              I understand this is a one-time payment for AI product photography services and agree to the{" "}
              <a
                className="underline underline-offset-2 hover:text-brand"
                href="/legal/refund-policy"
                target="_blank"
                rel="noreferrer"
              >
                refund policy
              </a>{" "}
              and{" "}
              <a
                className="underline underline-offset-2 hover:text-brand"
                href="/legal/revision-policy"
                target="_blank"
                rel="noreferrer"
              >
                revision policy
              </a>
              .
            </label>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <div className="font-semibold">Payment options coming soon</div>
              <p className="mt-1 leading-6 text-amber-700">
                Payment options coming soon · Project orders will open shortly.
              </p>
            </div>
            <Button
              type="submit"
              className="h-14 w-full rounded-2xl text-base font-semibold"
              disabled
              aria-disabled="true"
            >
              Payment options coming soon · Project orders will open shortly.
            </Button>
          </div>
        </form>
      </Card>
    );
  }

  const maxImages = getMaxImagesForSku(selectedSku);

  return (
    <Card className="p-8" id="service-form-card">
      <form onSubmit={handleContinueFromBrief} className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">
            Step 1 of 2
          </p>
          <h3 className="mt-1 text-xl font-semibold text-ink">Project brief</h3>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            Tell us about your product and preferences so we can create the perfect images.
          </p>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Choose a package
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SKU_ORDER.map((sku) => {
              const cents = SERVICE_SKU_AMOUNT_CENTS[sku];
              const selected = selectedSku === sku;
              return (
                <button
                  key={sku}
                  type="button"
                  onClick={() => {
                    setSelectedSku(sku);
                    setProjectBrief((prev) => ({
                      ...prev,
                      numberOfImages: Math.min(prev.numberOfImages, getMaxImagesForSku(sku))
                    }));
                    setError(null);
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-brand bg-brand/10 ring-2 ring-brand/30"
                      : "border-black/10 hover:border-black/20"
                  }`}
                >
                  <span className="text-sm font-semibold text-foreground">
                    {SERVICE_SKU_LABEL[sku]}
                    {sku === "GROWTH_59" && (
                      <span className="ml-2 inline-flex items-center rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">
                        Featured
                      </span>
                    )}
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

        <div className="space-y-4 rounded-2xl border border-black/10 bg-black/[0.02] p-5">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Project details
          </h4>

          <div>
            <label
              htmlFor="productCategory"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Product category
            </label>
            <select
              id="productCategory"
              value={projectBrief.productCategory}
              onChange={(e) => updateBrief("productCategory", e.target.value)}
              className={cn(
                "h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
              )}
            >
              {PRODUCT_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="stylePreference"
                className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Style preference
              </label>
              <select
                id="stylePreference"
                value={projectBrief.stylePreference}
                onChange={(e) =>
                  updateBrief("stylePreference", e.target.value as ProjectBriefData["stylePreference"])
                }
                className={cn(
                  "h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                )}
              >
                {STYLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="aspectRatio"
                className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Aspect ratio
              </label>
              <select
                id="aspectRatio"
                value={projectBrief.aspectRatio}
                onChange={(e) =>
                  updateBrief("aspectRatio", e.target.value as ProjectBriefData["aspectRatio"])
                }
                className={cn(
                  "h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                )}
              >
                {ASPECT_RATIO_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="numberOfImages"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Number of images (1–{maxImages} for {SERVICE_SKU_LABEL[selectedSku]})
            </label>
            <Input
              id="numberOfImages"
              type="number"
              min={1}
              max={maxImages}
              value={projectBrief.numberOfImages}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (isNaN(val)) {
                  updateBrief("numberOfImages", 1);
                } else {
                  updateBrief(
                    "numberOfImages",
                    Math.max(1, Math.min(maxImages, val))
                  );
                }
              }}
            />
          </div>

          <div>
            <label
              htmlFor="referenceNotes"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Reference notes
            </label>
            <Textarea
              id="referenceNotes"
              rows={3}
              placeholder="Describe your product, any specific colors, backgrounds, mood, or reference links you'd like us to consider."
              value={projectBrief.referenceNotes}
              onChange={(e) => updateBrief("referenceNotes", e.target.value)}
            />
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-black/10 bg-white p-4">
            <input
              id="permissionConfirmed"
              type="checkbox"
              className="mt-1 h-4 w-4 cursor-pointer rounded border-black/20 accent-brand"
              checked={projectBrief.permissionConfirmed}
              onChange={(e) => updateBrief("permissionConfirmed", e.target.checked)}
            />
            <label
              htmlFor="permissionConfirmed"
              className="cursor-pointer select-none text-sm leading-6 text-foreground"
            >
              I confirm I own or have permission to use all product photos being uploaded.
            </label>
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
              Processing…
            </span>
          ) : isFreePreview ? (
            "Continue · Get Free Preview"
          ) : (
            `Continue to details · ${displayAmount}`
          )}
        </Button>
      </form>
    </Card>
  );
}
