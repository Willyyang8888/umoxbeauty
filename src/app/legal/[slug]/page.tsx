import { notFound, redirect } from "next/navigation";

import { Card } from "@/components/ui/card";
import { defaultLegalPlaceholders, getSiteContent, hasMissingLegalPlaceholders } from "@/lib/content";
import { isProductionLikeEnvironment } from "@/lib/release-readiness";

const LAST_UPDATED = "August 26, 2026";

const STANDARD_BUSINESS_DESCRIPTION =
  "MOK Image provides custom AI-assisted product photography and commercial product image services directly to customers. Revenue from these services supports the ongoing delivery, improvement and operation of our commercial imagery platform.";

const legalContent: Record<string, { title: string; body: string[] }> = {
  "terms-of-service": {
    title: "Terms of Service",
    body: [
      "This website is operated by [LEGAL_COMPANY_NAME], business number [BUSINESS_NUMBER], with a public business address at [REGISTERED_ADDRESS]. MOK Image is a commercial online service business that provides custom AI-assisted product photography and commercial product image services directly to customers.",
      STANDARD_BUSINESS_DESCRIPTION,
      "MOK Image provides custom AI-assisted product photography and commercial product image creation services for business and commercial use. Each service is delivered as digital image files based on materials and instructions provided by the customer.",
      "Customers represent and warrant that they own, or have all necessary rights, licenses and permissions to use, any product photographs, logos, brand assets, reference images and other materials uploaded or submitted to MOK Image for the creation of deliverables. Customers are solely responsible for ensuring their source materials do not infringe the intellectual property or privacy rights of any third party.",
      "All image output produced by MOK Image is AI-assisted and may require professional review and interpretation. Every final deliverable passes through a quality control review process before digital delivery to the customer.",
      "Delivery times stated on service descriptions, order confirmations or the MOK Image website are estimates and target timelines only. They are not absolute guarantees. Delivery may be delayed due to file quality, request complexity, revision volume, technical issues or third-party factors beyond our reasonable control.",
      "Customers may not use MOK Image services to create, process or distribute content that is unlawful, infringing, defamatory, deceptive, harmful, misleading, pornographic, discriminatory, or that violates any applicable law, regulation or third-party right. Prohibited uses include, without limitation, content that infringes trademarks, copyrights, trade secrets, publicity rights or privacy rights.",
      "Upon full payment and final digital delivery of the ordered images, MOK Image grants to the customer a non-exclusive, worldwide, commercial-use license to use, reproduce, distribute and display the final delivered images for the customer's own internal and external business purposes. This license is subject to (a) the customer's continuing ownership or lawful right to use any source materials incorporated into the deliverable, and (b) all applicable laws, industry standards and third-party rights. Title to and ownership of MOK Image's proprietary methods, workflow, platform and pre-existing assets remain with MOK Image.",
      "By using this website and MOK Image services, customers agree to provide accurate order information, use the service lawfully, and avoid fraudulent, abusive, or unauthorized payment activity.",
      "Payments made through this website are one-time payments for custom commercial imagery services delivered electronically. They do not create equity, profit-sharing rights, repayment rights, or any ownership interest in the operator or the MOK Image platform.",
      "The operator may suspend access, cancel transactions, decline order submissions, or limit use of the website or services where fraud, abuse, legal non-compliance, security concerns, or payment processor restrictions apply.",
      "Questions about these terms may be directed to [SUPPORT_EMAIL] or through the contact page."
    ]
  },
  "privacy-policy": {
    title: "Privacy Policy",
    body: [
      "MOK Image is a commercial online product photography and commercial imagery service operated by [LEGAL_COMPANY_NAME]. This privacy policy describes how personal information is collected, used, retained and protected when you purchase and receive our custom AI-assisted product image services.",
      STANDARD_BUSINESS_DESCRIPTION,
      "The site collects only the information reasonably needed to process orders, deliver custom commercial imagery services, communicate with customers, operate the business, maintain security, and meet legal or payment compliance requirements.",
      "This information may include: customer name and email address, order details and service selections, any messages or notes provided with an order, uploaded product images, reference images, logos and brand assets, payment status and permitted payment summaries, and technical or security data such as IP address, device information and session identifiers used for fraud prevention, security and service reliability.",
      "Payment card data, including card numbers and CVV values, is handled directly by approved third-party payment processors at checkout. MOK Image does not store full card numbers or CVV values on its own servers.",
      "Submitted information may be used for order processing, service delivery, production of the requested commercial imagery, receipts, customer service, revision handling, fraud review, refund review, internal reporting, legal compliance, and security protection of the platform.",
      "",
      "### Product Image Upload and Processing",
      "Uploading product photographs, reference images, logos and brand assets is required for customers who wish to receive custom commercial imagery tailored to their products and brand. These uploaded files are used solely to create the commercial images requested by the customer as part of the ordered service.",
      "Uploaded product images and reference materials may be processed using AI-assisted tools and workflows owned or licensed by MOK Image, for the sole purpose of producing the customer's requested deliverables.",
      "Uploaded files and any personal information associated with them are not sold, licensed or shared with third parties for any purpose unrelated to the delivery of the ordered service.",
      "Uploaded product images and related personal information are not used for biometric identification, identity verification, facial recognition, or any purpose other than producing the customer's requested commercial imagery.",
      "Customers may request deletion of their uploaded product images, reference files and related personal information by contacting MOK Image at [SUPPORT_EMAIL] or through the contact page. Deletion requests will be processed within a reasonable timeframe, subject to any applicable legal or accounting retention requirements.",
      "",
      "Customer files and order records are retained for as long as reasonably necessary to deliver the ordered service, handle revisions, process refunds, comply with legal obligations, resolve disputes, and enforce our agreements. After this period, files may be securely deleted or anonymized.",
      "Privacy requests, access requests, correction requests, or deletion requests may be sent to [SUPPORT_EMAIL] or by using the contact page. Customers also have the right to contact their local data protection authority regarding any concerns."
    ]
  },
  "refund-policy": {
    title: "Refund & Cancellation Policy",
    body: [
      "Order payments are one-time purchases for custom AI-assisted product photography and commercial image services delivered online by MOK Image. Refunds are reviewed case by case and are not automatically guaranteed in every situation.",
      STANDARD_BUSINESS_DESCRIPTION,
      "",
      "### Before Production Begins",
      "If a customer requests cancellation before production has started on their order, the customer is eligible for a full refund of the amount paid. Production is considered to have begun when MOK Image has confirmed order acceptance and started processing, reviewing or working on the customer's uploaded materials or service request.",
      "",
      "### After Production Has Started",
      "If a customer requests cancellation or refund after production has started but before final digital delivery, the refund will be calculated based on the proportion of work completed at the time of the request. Alternatively, and where reasonable, MOK Image may offer a redo or revision path in place of a refund. The final decision on the appropriate remedy will be communicated to the customer in writing.",
      "",
      "### After Final Digital Delivery",
      "Once final image deliverables have been digitally delivered to the customer, no automatic full refund is provided. Dissatisfaction with delivered imagery that requires reasonable edits or adjustments must be addressed through the MOK Image revision process, not through an automatic full refund request. Revision eligibility depends on the service tier purchased.",
      "",
      "Duplicate payments, technical processing errors, unauthorized transactions, or other exceptional cases may be considered for a full or partial refund at the reasonable discretion of MOK Image, consistent with applicable law and payment processor rules.",
      "Refund requests may be submitted through our Contact page. Please include the email address used for the payment and the approximate payment date, amount, and order reference.",
      "Approved refunds are sent back to the original payment method whenever the payment processor allows it, and refund timing may depend on the card issuer or payment provider.",
      "This Refund & Cancellation Policy does not affect any statutory or consumer rights that apply to you under applicable law, and such rights remain fully enforceable.",
      "Questions about refunds or cancellations should be directed to [SUPPORT_EMAIL] or through the contact page."
    ]
  },
  "revision-policy": {
    title: "Revision Policy",
    body: [
      "MOK Image offers revision rounds as part of each paid service tier. Revisions are intended to refine and adjust delivered imagery within the original visual direction and product scope of the order.",
      STANDARD_BUSINESS_DESCRIPTION,
      "",
      "### Included Revision Rounds by Service Tier",
      "Starter Package: includes 2 (two) rounds of revisions per order.",
      "Growth Package: includes 3 (three) rounds of revisions per order.",
      "Campaign Package: includes 5 (five) rounds of revisions per order.",
      "Free Preview orders do not include any revisions. A Free Preview is provided as-is, and any further changes or follow-up work must be purchased as a separate paid service.",
      "",
      "### What Counts as a Revision",
      "A revision is a reasonable, targeted adjustment to an already-delivered image that stays within the original visual direction and uses the same product and brand assets. Examples include: background color adjustments, lighting and shadow fine-tuning, minor stylistic adjustments to maintain visual consistency, crop and aspect ratio changes, small compositional refinements, and minor text or graphic adjustments to the existing layout.",
      "A request that introduces a completely new visual direction, new scene, new environment, new style, or new product (including a product that was not part of the original order and its uploaded source materials) is not treated as a revision. Such requests are considered new work and must be ordered and paid for separately.",
      "",
      "### How to Request a Revision",
      "Revision requests must be submitted within 7 (seven) calendar days of the date of final digital delivery of the order, using the contact information provided in the delivery email or through the MOK Image contact page at [SUPPORT_EMAIL]. Requests received after this window may be declined or treated as a new paid order.",
      "",
      "### Additional Revisions",
      "If the customer requests revisions beyond the number of rounds included in their purchased service tier, MOK Image may make additional revision rounds available for purchase at an additional per-round or per-request rate. The applicable rate will be communicated to the customer before any additional work begins.",
      "Questions about this Revision Policy should be directed to [SUPPORT_EMAIL] or through the contact page."
    ]
  }
};

export default async function LegalPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug === "funding-disclosure") {
    redirect("/legal/terms-of-service");
  }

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
        {page.body.map((paragraph, idx) => {
          if (paragraph === "") {
            return <div key={`spacer-${idx}`} className="h-4" />;
          }
          if (paragraph.startsWith("### ")) {
            return (
              <h3
                key={`h3-${idx}`}
                className="text-lg font-semibold tracking-tight text-ink mt-2 mb-2"
              >
                {paragraph.replace(/^###\s+/, "")}
              </h3>
            );
          }
          return (
            <p key={`p-${idx}`} className="text-sm leading-7 text-zinc-600">
              {replacePlaceholders(paragraph, placeholders)}
            </p>
          );
        })}
      </Card>
    </div>
  );
}

function replacePlaceholders(text: string, placeholders: Record<string, string>) {
  return Object.entries(placeholders).reduce((result, [key, value]) => {
    return result.split(`[${key}]`).join(value);
  }, text);
}
