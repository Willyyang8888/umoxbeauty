import Link from "next/link";
import { notFound } from "next/navigation";

import { SupportStatusCard } from "@/components/support/support-status-card";
import { Card } from "@/components/ui/card";
import { getPublicTransaction } from "@/server/services/support-service";

export default async function FailedPage({
  params
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const transaction = await getPublicTransaction(reference);

  if (!transaction) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-12">
      <SupportStatusCard
        title="Payment was not completed"
        description="The payment was not finalized. Payment options for Umox Beauty digital services are currently being updated and will be available shortly."
        transaction={transaction}
      />
      <Card>
        <p className="text-sm font-semibold text-ink">Next steps</p>
        <div className="mt-4 flex flex-col gap-3">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <div className="font-semibold">Payment options coming soon</div>
            <p className="mt-1 leading-6 text-amber-700">
              We are currently updating our checkout system. Online payment processing for Umox
              Beauty digital services will be available shortly. Thank you for your patience.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/support"
              className="rounded-full border border-black/10 px-5 py-3 text-sm font-semibold text-ink"
            >
              Browse services
            </Link>
            <Link
              href="/"
              className="rounded-full border border-black/10 px-5 py-3 text-sm font-semibold text-ink"
            >
              Back to homepage
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
