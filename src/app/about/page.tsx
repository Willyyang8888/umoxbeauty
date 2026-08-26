import { Card } from "@/components/ui/card";
import { defaultLegalPlaceholders, getSiteContent } from "@/lib/content";

export default async function AboutPage() {
  const content = await getSiteContent();
  const placeholders = (content.legalPlaceholders ?? defaultLegalPlaceholders) as Record<string, string>;
  const companyName = placeholders.LEGAL_COMPANY_NAME ?? defaultLegalPlaceholders.LEGAL_COMPANY_NAME;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">About</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">About Umox Beauty</h1>
        <p className="mt-4 text-base leading-8 text-zinc-600">
          Umox Beauty is a commercial online digital beauty service business operated by a
          Canadian company. Umox Beauty provides personalized digital beauty guides, reports and
          AI-assisted beauty consultation services directly to customers. Revenue from these
          services supports the ongoing delivery, improvement and operation of our digital
          services.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Card>
          <p className="text-sm font-semibold text-ink">What Umox Beauty offers</p>
          <div className="mt-3 space-y-3 text-sm leading-7 text-zinc-600">
            <p>
              <strong>Beauty Starter Guide —</strong> a simple digital guide with practical
              everyday beauty, product category and style recommendations based on your
              preferences.
            </p>
            <p>
              <strong>Personalized Beauty Report —</strong> a more detailed personalized report
              covering goals, skin, makeup preferences, current products and style preferences.
            </p>
            <p>
              <strong>Premium AI Beauty Consultation —</strong> our most in-depth service,
              combining AI-assisted analysis with customized beauty, product, makeup and style
              recommendations.
            </p>
          </div>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">How our services work</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-zinc-600">
            <li>Choose the service level that fits your needs.</li>
            <li>Complete a short questionnaire after purchase (photo upload is optional).</li>
            <li>
              Receive your personalized guide, report or consultation digitally by the email
              address provided with your order.
            </li>
          </ol>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">Who operates Umox Beauty</p>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            Umox Beauty is operated by the Canadian company {companyName}. All services are
            delivered digitally as one-time purchases and are billed in Canadian dollars.
          </p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">Important disclaimer</p>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            Umox Beauty provides general beauty, cosmetic and style recommendations. We do not
            provide medical diagnosis, medical treatment, dermatological advice or prescription
            guidance. Always consult a qualified healthcare professional for medical questions
            related to your skin, health or cosmetic use.
          </p>
        </Card>
        <Card className="md:col-span-2">
          <p className="text-sm font-semibold text-ink">Operator details</p>
          <div className="mt-3 space-y-2 text-sm leading-7 text-zinc-600">
            <p>Legal company name: {placeholders.LEGAL_COMPANY_NAME}</p>
            <p>Customer service email: {placeholders.SUPPORT_EMAIL}</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
