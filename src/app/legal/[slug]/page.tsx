import { notFound } from "next/navigation";

import { Card } from "@/components/ui/card";
import { defaultLegalPlaceholders, getSiteContent, hasMissingLegalPlaceholders } from "@/lib/content";
import { isProductionLikeEnvironment } from "@/lib/release-readiness";

const LAST_UPDATED = "August 25, 2026";

const legalContent: Record<string, { title: string; body: string[] }> = {
  "terms-of-use": {
    title: "Terms of Use",
    body: [
      "This website is operated by [LEGAL_COMPANY_NAME], business number [BUSINESS_NUMBER], with a public business address at [REGISTERED_ADDRESS]. It offers digital beauty services sold directly by the operator and is not a public fundraising marketplace.",
      "By using this website, you agree to provide accurate information, use the service lawfully, and avoid fraudulent, abusive, or unauthorized payment activity.",
      "Payments made through this website are one-time payments for digital beauty services delivered electronically. They do not create equity, profit-sharing rights, repayment rights, or any ownership interest in the operator or the Umox Beauty project.",
      "The operator may suspend access, cancel transactions, decline order submissions, or limit use of the website where fraud, abuse, legal non-compliance, security concerns, or payment processor restrictions apply.",
      "Questions about these terms may be directed to [SUPPORT_EMAIL] or through the contact page."
    ]
  },
  "privacy-policy": {
    title: "Privacy Policy",
    body: [
      "The site collects only the information reasonably needed to process orders, deliver digital beauty services, communicate with customers, operate the business, maintain security, and meet legal or payment compliance requirements. This may include name, email, amount, order notes, questionnaire responses, transaction references, and permitted payment summaries.",
      "Card details are handled by Stripe or other approved third-party payment providers. The operator does not store full card numbers or CVV values on its own servers.",
      "The site does not request SIN, government identity documents, or other unnecessary personal information for ordinary digital service orders.",
      "Submitted information may be used for order processing, service delivery, receipts, customer service, fraud review, refund review, internal reporting, and legal compliance.",
      "Privacy requests, correction requests, or deletion requests may be sent to [SUPPORT_EMAIL] or by using the contact page."
    ]
  },
  "payment-policy": {
    title: "Payment Policy",
    body: [
      "This website accepts one-time payments for digital beauty services offered by Umox Beauty. Payments are processed in Canadian dollars unless another currency is clearly presented at checkout.",
      "Credit card payments are processed through Stripe or other approved third-party payment providers. The operator does not store full card numbers or CVV values on its own servers.",
      "A payment is not treated as successful solely because a customer is redirected back to the website. Final payment status is determined by the operator's server-side records and verified payment processor notifications, including webhooks where applicable.",
      "Minimum and maximum payment amounts are enforced server-side. The operator may decline, cancel, or review a payment attempt where fraud, abuse, technical error, sanctions screening, card issuer restrictions, or payment processor requirements apply.",
      "Payments made through this website are not charitable donations for Canadian income tax receipt purposes unless the operator separately publishes valid charitable registration information and expressly states that official charitable receipts are available."
    ]
  },
  "refund-policy": {
    title: "Refund Policy",
    body: [
      "Order payments are one-time purchases for digital beauty services. Refunds are reviewed case by case and are not automatically guaranteed in every situation.",
      "Refund requests are reviewed according to the operator's policy, payment processor rules, transaction records, and the circumstances of the request.",
      "Where appropriate, the operator may issue a full or partial refund for reasons such as duplicate payments, technical processing errors, unauthorized transactions, failure to deliver the purchased service, or other exceptional cases.",
      "Refund requests may be submitted through our Contact page. Please include the email address used for the payment and the approximate payment date, amount, and order reference.",
      "Approved refunds are sent back to the original payment method whenever the payment processor allows it, and refund timing may depend on the card issuer or payment provider.",
      "Questions about refunds should be directed to [SUPPORT_EMAIL] or through the contact page."
    ]
  },
  "cookie-policy": {
    title: "Cookie Policy",
    body: [
      "This website uses essential cookies and similar technologies that are necessary for core site functions such as security, fraud prevention, session handling, payment workflows, and administrator authentication.",
      "These essential technologies help the operator keep the website available, protect payment and account workflows, and remember limited session state needed for secure operation.",
      "The operator aims to minimize optional tracking. Non-essential analytics, advertising, or marketing cookies should not be enabled without appropriate disclosure and, where legally required, user consent.",
      "If optional cookies or analytics tools are added in the future, this policy should be updated to explain what is used, why it is used, and what choices users have."
    ]
  },
  "funding-disclosure": {
    title: "Service Description",
    body: [
      "Payments made through this website purchase digital beauty services offered directly by Umox Beauty. Revenue is received and controlled by [LEGAL_COMPANY_NAME] and is not collected on behalf of third-party campaign creators, charities, public fundraising platforms, or unrelated beneficiaries.",
      "A payment made through this website is a one-time purchase of a digital beauty service, guide, report, or consultation. It does not create equity, profit-sharing rights, debt, repayment rights, ownership interests, or any contractual entitlement to unrelated future products or financial returns unless expressly stated elsewhere in writing.",
      "Payments are not charitable or tax-deductible donations, and no Canadian charitable tax receipt is issued.",
      "Current service purpose: [PROJECT_PURPOSE] Service operations: [FUND_USAGE_DESCRIPTION]",
      "Public questions about orders, service delivery, privacy, or refunds may be directed to [SUPPORT_EMAIL] or through the contact page."
    ]
  }
};

export default async function LegalPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = legalContent[slug];

  if (!page) {
    notFound();
  }

  const content = await getSiteContent();
  const placeholders = (content.legalPlaceholders ?? defaultLegalPlaceholders) as Record<string, string>;
  const blockedInProduction = isProductionLikeEnvironment() && hasMissingLegalPlaceholders(placeholders);

  if (blockedInProduction) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12">
        <Card className="space-y-4 border-amber-200 bg-amber-50">
          <p className="text-xs font-semibold tracking-[0.22em] text-amber-800 uppercase">Legal</p>
          <h1 className="text-3xl font-semibold tracking-tight text-amber-950">Legal page temporarily unavailable</h1>
          <p className="text-sm leading-7 text-amber-900">
            This legal page is blocked in production because required company or contact information has
            not been fully configured. Update the legal placeholders in admin content settings before
            publishing.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <Card className="space-y-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">Legal</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">{page.title}</h1>
          <p className="mt-3 text-xs font-medium leading-6 text-zinc-500">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
        {page.body.map((paragraph) => (
          <p key={paragraph} className="text-sm leading-7 text-zinc-600">
            {replacePlaceholders(paragraph, placeholders)}
          </p>
        ))}
      </Card>
    </div>
  );
}

function replacePlaceholders(text: string, placeholders: Record<string, string>) {
  return Object.entries(placeholders).reduce((result, [key, value]) => {
    return result.split(`[${key}]`).join(value);
  }, text);
}
