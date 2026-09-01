import { Card } from "@/components/ui/card";
import { ContactForm } from "@/components/contact-form";
import { defaultLegalPlaceholders, getSiteContent } from "@/lib/content";

export default async function ContactPage() {
  const content = await getSiteContent();
  const placeholders = (content.legalPlaceholders ?? defaultLegalPlaceholders) as Record<string, string>;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">Contact</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">Contact MOK Image</h1>
        <p className="mt-4 text-base leading-8 text-zinc-600">
          For project inquiries, order questions, delivery help, revision requests, refund assistance or business partnerships, send us a message below.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <ContactForm />
        <Card>
          <p className="text-sm font-semibold text-ink">Public contact details</p>
          <div className="mt-4 space-y-3 text-sm leading-7 text-zinc-600">
            <p>Operator: 1498780 B.C. LTD. ({placeholders.LEGAL_COMPANY_NAME})</p>
            <p>Email: {placeholders.SUPPORT_EMAIL}</p>
            <p>Response time: Within 1 business day for most inquiries</p>
            <p>Order references: Include your order number (if available) to help us assist faster.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
