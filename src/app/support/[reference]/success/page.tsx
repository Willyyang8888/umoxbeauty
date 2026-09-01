import Link from "next/link";
import { notFound } from "next/navigation";

import { QuestionnaireForm } from "@/components/support/questionnaire-form";
import { Card } from "@/components/ui/card";
import {
  SERVICE_SKU_LABEL,
  skuFromAmount,
  type ServiceSku
} from "@/features/support/schema";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getPublicTransaction } from "@/server/services/support-service";

export default async function SuccessPage({
  params
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const transaction = await getPublicTransaction(reference);

  if (!transaction) {
    notFound();
  }

  const sku =
    (transaction.metadata as { serviceSku?: ServiceSku } | null)?.serviceSku ??
    skuFromAmount(transaction.amount) ??
    "STARTER_29";
  const serviceName = SERVICE_SKU_LABEL[sku];
  const isFreePreview = sku === "FREE_PREVIEW_0";

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <Card className="p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
              Order confirmed
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
              Project Ordered Successfully
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-600">
              {isFreePreview
                ? "Your Free Preview request has been received. Your watermarked preview image will be delivered by email within 24 hours."
                : "Thank you for your order. MOK Image will begin preparing your AI product photography project. Delivery will be sent by email within the timeframe for your package."}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Paid · One-time
          </div>
        </div>

        <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-zinc-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Package
            </dt>
            <dd className="mt-2 text-sm font-medium text-ink">{serviceName}</dd>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Amount
            </dt>
            <dd className="mt-2 text-sm font-medium text-ink">
              {formatCurrency(transaction.amount, transaction.currency)}
            </dd>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Order reference
            </dt>
            <dd className="mt-2 text-sm font-medium text-ink">{transaction.publicReference}</dd>
          </div>
          <div className="rounded-2xl bg-zinc-50 p-4">
            <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Paid
            </dt>
            <dd className="mt-2 text-sm font-medium text-ink">
              {transaction.paidAt ? formatDate(transaction.paidAt) : formatDate(transaction.createdAt)}
            </dd>
          </div>
        </dl>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-black/10 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Delivery
            </p>
            <p className="mt-2 text-sm text-ink">
              Digital delivery to{" "}
              <span className="font-medium">
                {transaction.donorEmail || "the customer email provided with your order"}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-black/10 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Payment method
            </p>
            <p className="mt-2 text-sm text-ink">
              {transaction.gateway}
              {transaction.cardBrand && transaction.cardLast4
                ? ` · ${transaction.cardBrand} •• ${transaction.cardLast4}`
                : ""}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full border border-black/10 px-5 py-3 text-sm font-semibold text-ink"
          >
            Back to homepage
          </Link>
          <Link
            href="/support"
            className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white"
          >
            Browse services
          </Link>
        </div>
      </Card>

      <QuestionnaireForm
        reference={transaction.publicReference}
        sku={sku}
        defaultName={transaction.donorName}
        defaultEmail={transaction.donorEmail}
      />
    </div>
  );
}
