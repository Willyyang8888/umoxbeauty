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
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">About MOK Image</h1>
        <p className="mt-4 text-base leading-8 text-zinc-600">
          MOK Image is operated by 1498780 B.C. LTD., a Canadian company that provides custom
          AI-assisted product photography and commercial image services for e-commerce stores,
          Amazon/Etsy listings, advertisements and social media. Revenue from these services
          supports the ongoing delivery, improvement and operation of our digital services.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Card>
          <p className="text-sm font-semibold text-ink">What MOK Image offers</p>
          <div className="mt-3 space-y-3 text-sm leading-7 text-zinc-600">
            <p>
              <strong>Free Preview —</strong> a single watermarked low-resolution preview to
              confirm the style and direction before committing to a paid project.
            </p>
            <p>
              <strong>Starter —</strong> a compact package for new listings or a quick refresh,
              delivering up to 3 finished product images with two revision rounds.
            </p>
            <p>
              <strong>Growth —</strong> our standard package, delivering up to 10 finished images
              with three revision rounds, ideal for store launches and catalog updates.
            </p>
            <p>
              <strong>Campaign —</strong> our largest package with priority turnaround, delivering
              up to 25 finished images with five revision rounds for campaigns and paid ads.
            </p>
          </div>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">How our services work</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-zinc-600">
            <li>Upload your existing product snapshots — phone photos are fine.</li>
            <li>Choose a curated visual style or describe your brand aesthetic and preferences.</li>
            <li>
              Our AI-assisted pipeline generates polished commercial imagery, quality-checked and
              delivered digitally to the email address provided with your order.
            </li>
          </ol>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">Who operates MOK Image</p>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            MOK Image is operated by the Canadian company {companyName}. All services are
            delivered digitally as one-time purchases and are billed in Canadian dollars.
          </p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-ink">Important disclaimer</p>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            MOK Image provides AI-assisted commercial imagery services. Final outputs are
            quality-controlled before delivery. AI-generated results may require interpretation
            and do not guarantee identical replication of any specific style, trademarked setting
            or third-party copyrighted scene.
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
