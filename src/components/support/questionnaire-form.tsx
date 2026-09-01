"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import {
  SERVICE_SKU_LABEL,
  projectBriefSchema,
  type ServiceSku
} from "@/features/support/schema";

type QuestionnaireFormProps = {
  reference: string;
  sku: ServiceSku;
  defaultName?: string;
  defaultEmail?: string;
};

type StylePreference =
  | ""
  | "Studio"
  | "Lifestyle"
  | "Luxury"
  | "Minimal"
  | "Nature"
  | "Seasonal"
  | "Custom";

type AspectRatio = "" | "1:1" | "4:5" | "16:9" | "3:4" | "Custom";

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

const STYLE_PREFERENCE_OPTIONS: Array<{ value: StylePreference; label: string }> = [
  { value: "", label: "Select a style" },
  { value: "Studio", label: "Studio" },
  { value: "Lifestyle", label: "Lifestyle" },
  { value: "Luxury", label: "Luxury" },
  { value: "Minimal", label: "Minimal" },
  { value: "Nature", label: "Nature" },
  { value: "Seasonal", label: "Seasonal" },
  { value: "Custom", label: "Custom" }
];

const ASPECT_RATIO_OPTIONS: Array<{ value: AspectRatio; label: string }> = [
  { value: "", label: "Select aspect ratio" },
  { value: "1:1", label: "1:1 (Square)" },
  { value: "4:5", label: "4:5 (Portrait)" },
  { value: "16:9", label: "16:9 (Landscape)" },
  { value: "3:4", label: "3:4 (Classic portrait)" },
  { value: "Custom", label: "Custom" }
];

function getMaxImagesForSku(sku: ServiceSku): number {
  switch (sku) {
    case "FREE_PREVIEW_0":
      return 1;
    case "STARTER_29":
      return 3;
    case "GROWTH_59":
      return 10;
    case "CAMPAIGN_99":
      return 25;
  }
}

function normalizeStyle(value: StylePreference):
  | "Studio"
  | "Lifestyle"
  | "Luxury"
  | "Minimal"
  | "Nature"
  | "Seasonal" {
  if (
    value === "Studio" ||
    value === "Lifestyle" ||
    value === "Luxury" ||
    value === "Minimal" ||
    value === "Nature" ||
    value === "Seasonal"
  ) {
    return value;
  }
  return "Studio";
}

function normalizeAspect(value: AspectRatio): "1:1" | "4:5" | "16:9" | "3:4" {
  if (value === "1:1" || value === "4:5" || value === "16:9" || value === "3:4") {
    return value;
  }
  return "1:1";
}

export function QuestionnaireForm({
  reference,
  sku,
  defaultName = "",
  defaultEmail = ""
}: QuestionnaireFormProps) {
  const maxImages = getMaxImagesForSku(sku);

  const [form, setForm] = useState({
    productCategory: "",
    productName: "",
    brandName: "",
    stylePreference: "" as StylePreference,
    backgroundPreference: "",
    aspectRatio: "" as AspectRatio,
    numberOfImages: sku === "FREE_PREVIEW_0" ? 1 : Math.min(3, maxImages),
    colorPaletteNotes: "",
    referenceNotes: "",
    permissionConfirmed: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): string | null {
    if (!form.productCategory.trim()) {
      return "Please select a product category.";
    }
    if (!form.stylePreference) {
      return "Please select a style preference.";
    }
    if (!form.aspectRatio) {
      return "Please select an aspect ratio.";
    }
    if (form.numberOfImages < 1 || form.numberOfImages > maxImages) {
      return `Number of images must be between 1 and ${maxImages} for this package.`;
    }
    if (!form.permissionConfirmed) {
      return "You must confirm that you own or have permission to use all product photos uploaded for this project.";
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errorMsg = validate();
    if (errorMsg) {
      setError(errorMsg);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const schemaPayload = projectBriefSchema.parse({
        productCategory: form.productCategory,
        stylePreference: normalizeStyle(form.stylePreference),
        aspectRatio: normalizeAspect(form.aspectRatio),
        numberOfImages: form.numberOfImages,
        referenceNotes: form.referenceNotes,
        permissionConfirmed: true
      });
      const submissionPayload = {
        ...schemaPayload,
        stylePreferenceRaw: form.stylePreference,
        aspectRatioRaw: form.aspectRatio,
        productName: form.productName,
        brandName: form.brandName,
        backgroundPreference: form.backgroundPreference,
        colorPaletteNotes: form.colorPaletteNotes
      };
      const res = await fetch("/api/support/questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, data: submissionPayload })
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error ?? `Unable to save (HTTP ${res.status})`);
      }
      setSaved(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to save your project brief.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
            Project Brief
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Complete your details for {SERVICE_SKU_LABEL[sku]}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-600">
            Tell us about your project so we can create the perfect product imagery for you. The
            more detail you provide, the better your results.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <section className="rounded-2xl border border-black/10 bg-black/[0.02] p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Customer details
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Customer name
              </label>
              <Input
                id="q-fullname"
                placeholder="Jane Doe"
                autoComplete="name"
                value={defaultName}
                readOnly
                className="bg-white/60 text-muted-foreground"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Customer email
              </label>
              <Input
                id="q-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={defaultEmail}
                readOnly
                className="bg-white/60 text-muted-foreground"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-black/10 bg-black/[0.02] p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Project details
          </h3>

          <div>
            <label
              htmlFor="q-productCategory"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Product category
            </label>
            <select
              id="q-productCategory"
              value={form.productCategory}
              onChange={(e) => update("productCategory", e.target.value)}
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
                htmlFor="q-productName"
                className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Product name
              </label>
              <Input
                id="q-productName"
                placeholder="e.g. Hydrating Face Serum"
                value={form.productName}
                onChange={(e) => update("productName", e.target.value)}
              />
            </div>
            <div>
              <label
                htmlFor="q-brandName"
                className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Brand name <span className="normal-case text-zinc-400">(optional)</span>
              </label>
              <Input
                id="q-brandName"
                placeholder="e.g. Glow Co."
                value={form.brandName}
                onChange={(e) => update("brandName", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="q-stylePreference"
                className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Style preference
              </label>
              <select
                id="q-stylePreference"
                value={form.stylePreference}
                onChange={(e) =>
                  update("stylePreference", e.target.value as StylePreference)
                }
                className={cn(
                  "h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                )}
              >
                {STYLE_PREFERENCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="q-aspectRatio"
                className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Aspect ratio
              </label>
              <select
                id="q-aspectRatio"
                value={form.aspectRatio}
                onChange={(e) => update("aspectRatio", e.target.value as AspectRatio)}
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
              htmlFor="q-backgroundPreference"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Background preference
            </label>
            <Textarea
              id="q-backgroundPreference"
              rows={2}
              placeholder="e.g. Clean white background, warm marble, soft pastel gradient, outdoor greenery, etc."
              value={form.backgroundPreference}
              onChange={(e) => update("backgroundPreference", e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="q-numberOfImages"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Number of images (1–{maxImages} for {SERVICE_SKU_LABEL[sku]})
            </label>
            <Input
              id="q-numberOfImages"
              type="number"
              min={1}
              max={maxImages}
              value={form.numberOfImages}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (isNaN(val)) {
                  update("numberOfImages", 1);
                } else {
                  update("numberOfImages", Math.max(1, Math.min(maxImages, val)));
                }
              }}
            />
          </div>

          <div>
            <label
              htmlFor="q-colorPaletteNotes"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Color palette notes <span className="normal-case text-zinc-400">(optional)</span>
            </label>
            <Textarea
              id="q-colorPaletteNotes"
              rows={2}
              placeholder="e.g. Earth tones: terracotta, olive, warm sand. Keep packaging colors accurate — #2E7D5B bottle cap."
              value={form.colorPaletteNotes}
              onChange={(e) => update("colorPaletteNotes", e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="q-referenceNotes"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
            >
              Reference notes / special instructions
            </label>
            <Textarea
              id="q-referenceNotes"
              rows={4}
              placeholder="Describe the vibe, any reference images you plan to upload, angle preferences, composition ideas, use cases (website, Instagram, Amazon listings), or anything else we should know."
              value={form.referenceNotes}
              onChange={(e) => update("referenceNotes", e.target.value)}
            />
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-black/10 bg-white p-4">
            <input
              id="q-permissionConfirmed"
              type="checkbox"
              className="mt-1 h-4 w-4 cursor-pointer rounded border-black/20 accent-brand"
              checked={form.permissionConfirmed}
              onChange={(e) => update("permissionConfirmed", e.target.checked)}
            />
            <label
              htmlFor="q-permissionConfirmed"
              className="cursor-pointer select-none text-sm leading-6 text-foreground"
            >
              I confirm I own or have permission to use all product photos uploaded for this
              project.
            </label>
          </div>
        </section>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {saved && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            Project brief saved. We will create and deliver your product imagery to the email
            address provided with your order.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="max-w-xl text-xs leading-5 text-muted-foreground">
            Note: AI-assisted outputs may require interpretation. Our team quality-controls every
            delivery before sending. Your final images are delivered commercially usable for
            standard e-commerce and marketing purposes, subject to your rights in source
            materials.
          </p>
          <Button
            type="submit"
            className="h-14 min-w-64 rounded-2xl text-base font-semibold"
            disabled={submitting || saved}
          >
            {submitting ? (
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
                Saving…
              </span>
            ) : saved ? (
              "Saved ✓"
            ) : (
              "Save project brief"
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
