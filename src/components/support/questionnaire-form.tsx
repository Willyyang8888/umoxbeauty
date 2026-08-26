"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import {
  SERVICE_SKU_LABEL,
  questionnaireSchema,
  type ServiceSku
} from "@/features/support/schema";

type QuestionnaireFormProps = {
  reference: string;
  sku: ServiceSku;
  defaultName?: string;
  defaultEmail?: string;
};

const AGE_RANGE_OPTIONS = [
  { value: "", label: "Prefer not to say" },
  { value: "18-24", label: "18 – 24" },
  { value: "25-34", label: "25 – 34" },
  { value: "35-44", label: "35 – 44" },
  { value: "45-54", label: "45 – 54" },
  { value: "55-64", label: "55 – 64" },
  { value: "65+", label: "65+" }
];

const isPremiumTier = (sku: ServiceSku) =>
  sku === "PERSONALIZED_REPORT_25" || sku === "PREMIUM_CONSULTATION_50";

export function QuestionnaireForm({
  reference,
  sku,
  defaultName = "",
  defaultEmail = ""
}: QuestionnaireFormProps) {
  const [form, setForm] = useState({
    beautyGoals: "",
    preferences: "",
    additionalInformation: "",
    ageRange: "",
    currentProducts: "",
    specificQuestions: "",
    desiredStyle: "",
    skinConcerns: "",
    makeupPreferences: "",
    personalStyle: "",
    photoUploaded: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const data = questionnaireSchema.parse(form);
      const res = await fetch("/api/support/questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, data })
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error ?? `Unable to save (HTTP ${res.status})`);
      }
      setSaved(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to save your answers.";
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
            Questionnaire
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Complete your details for {SERVICE_SKU_LABEL[sku]}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-600">
            The information you provide helps us prepare your personalized digital beauty
            service. All fields below the contact section are optional unless marked.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <section className="rounded-2xl border border-black/10 bg-black/[0.02] p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Contact details
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Full name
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
                Email address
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

        <section className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            About your beauty goals
          </h3>

          <div>
            <label htmlFor="q-beautyGoals" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Beauty goals
            </label>
            <Textarea
              id="q-beautyGoals"
              rows={3}
              placeholder="What beauty, makeup or style outcomes are you hoping to achieve?"
              value={form.beautyGoals}
              onChange={(e) => update("beautyGoals", e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="q-preferences" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Preferences
            </label>
            <Textarea
              id="q-preferences"
              rows={3}
              placeholder="Share any product, brand, ingredient or style preferences you have."
              value={form.preferences}
              onChange={(e) => update("preferences", e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="q-additional" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Additional information
            </label>
            <Textarea
              id="q-additional"
              rows={3}
              placeholder="Anything else that would help us personalize your recommendations."
              value={form.additionalInformation}
              onChange={(e) => update("additionalInformation", e.target.value)}
            />
          </div>
        </section>

        {isPremiumTier(sku) && (
          <>
            <section className="space-y-4 rounded-2xl border border-brand/15 bg-brand/[0.03] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-brand">
                  Premium details
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-black/5">
                  Included with {SERVICE_SKU_LABEL[sku]}
                </span>
              </div>

              <div>
                <label htmlFor="q-ageRange" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Age range
                </label>
                <select
                  id="q-ageRange"
                  value={form.ageRange}
                  onChange={(e) => update("ageRange", e.target.value)}
                  className={cn(
                    "h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
                  )}
                >
                  {AGE_RANGE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="q-skin" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Skin concerns or preferences
                </label>
                <Textarea
                  id="q-skin"
                  rows={3}
                  placeholder="Skin type, concerns, sensitivities, or preferences."
                  value={form.skinConcerns}
                  onChange={(e) => update("skinConcerns", e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="q-makeup" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Makeup preferences
                </label>
                <Textarea
                  id="q-makeup"
                  rows={3}
                  placeholder="Makeup looks you enjoy, coverage preferences, shades, finishes."
                  value={form.makeupPreferences}
                  onChange={(e) => update("makeupPreferences", e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="q-style" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Personal style
                </label>
                <Textarea
                  id="q-style"
                  rows={3}
                  placeholder="How would you describe your personal aesthetic or style?"
                  value={form.personalStyle}
                  onChange={(e) => update("personalStyle", e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="q-products" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Current products used
                </label>
                <Textarea
                  id="q-products"
                  rows={3}
                  placeholder="List any skincare, makeup or beauty products you currently use."
                  value={form.currentProducts}
                  onChange={(e) => update("currentProducts", e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="q-questions" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Specific questions
                </label>
                <Textarea
                  id="q-questions"
                  rows={3}
                  placeholder="Ask any specific beauty, product or style questions you'd like addressed."
                  value={form.specificQuestions}
                  onChange={(e) => update("specificQuestions", e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="q-desired" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Desired style or look
                </label>
                <Textarea
                  id="q-desired"
                  rows={3}
                  placeholder="Describe the overall look or vibe you'd like to achieve."
                  value={form.desiredStyle}
                  onChange={(e) => update("desiredStyle", e.target.value)}
                />
              </div>

              <div className="rounded-2xl border border-black/10 bg-white p-4">
                <p className="text-sm font-medium text-ink">Photo upload</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Photo upload is optional. You can receive great recommendations based entirely
                  on the information you provide above. If you would like to share photos for
                  more personalized suggestions, you may upload them now and confirm below.
                </p>
                <div className="mt-4 flex items-start gap-2">
                  <input
                    id="q-photoUploaded"
                    type="checkbox"
                    className="mt-1 h-4 w-4 cursor-pointer rounded border-black/20 accent-brand"
                    checked={form.photoUploaded}
                    onChange={(e) => update("photoUploaded", e.target.checked)}
                  />
                  <label
                    htmlFor="q-photoUploaded"
                    className="cursor-pointer select-none text-sm leading-6 text-foreground"
                  >
                    I have uploaded photos for this order (optional).
                  </label>
                </div>
              </div>
            </section>
          </>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {saved && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            Questionnaire saved. We will send your personalized digital beauty service to the
            email on file shortly.
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-xs text-muted-foreground">
            Not a medical service. Recommendations are general beauty, cosmetic and style
            guidance only.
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
              "Save questionnaire"
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
