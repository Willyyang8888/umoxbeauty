import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Palette,
  Lightbulb,
  Shield,
  Lock,
  CreditCard,
  FileText,
  ClipboardList,
  UserCheck,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  Image as ImageIcon,
  Mail
} from "lucide-react";

import { Card } from "@/components/ui/card";

const valueProps = [
  {
    icon: Sparkles,
    title: "Personalized recommendations",
    body: "Makeup ideas, product suggestions and beauty guidance based on your tone, style, occasion, preferences and budget."
  },
  {
    icon: Palette,
    title: "Practical daily beauty guidance",
    body: "Get routines, colour pairings and suggestions that work for your lifestyle and the products you already own."
  },
  {
    icon: Lightbulb,
    title: "Smarter beauty decisions",
    body: "Clear, actionable suggestions without the noise of endless product comparisons and sponsored content."
  }
];

const services = [
  {
    icon: FileText,
    sku: "STARTER_GUIDE_10",
    name: "Beauty Starter Guide",
    price: "CA$10",
    amountCents: 1_000,
    tagline: "One-time purchase",
    description:
      "A simple personalized digital beauty guide with practical tips, product categories and beauty recommendations based on your preferences.",
    customerProvides: [
      "Basic beauty preferences",
      "Skin and makeup goals",
      "Style preferences"
    ],
    delivery: "Delivery: Within 2–4 hours. Delivered digitally by email.",
    cta: "Get Starter Guide — CA$10",
    helcimUrl:
      "https://umox-beauty.myhelcim.com/hosted/?token=a946759514cb28d14a4720&itemSKU1=Beauty+Starter+Guide&itemDescription1=Personalized+digital+beauty+guide+with+practical+beauty%2C+product%2C+makeup+and+style+recommendations.&itemQuantity1=1&itemPrice1=10&amountHash=abc942199fc1e9e7d97c5e3de623cb601f18b7bf9dc6dbefd91456423d61c4f5&itemPriceHash1=abc942199fc1e9e7d97c5e3de623cb601f18b7bf9dc6dbefd91456423d61c4f5"
  },
  {
    icon: ClipboardList,
    sku: "PERSONALIZED_REPORT_25",
    name: "Personalized Beauty Report",
    price: "CA$25",
    amountCents: 2_500,
    tagline: "One-time personalized report",
    featured: true,
    description:
      "Receive a more detailed personalized beauty report based on information you provide about yourself.",
    customerProvides: [
      "Age range (optional)",
      "Beauty goals and skin concerns",
      "Makeup and product preferences",
      "Products currently used",
      "Personal style and additional notes",
      "Photo upload (optional) for enhanced recommendations"
    ],
    delivery: "Delivery: Within 24–36 hours. Delivered digitally by email.",
    cta: "Get Personalized Report — CA$25",
    helcimUrl:
      "https://umox-beauty.myhelcim.com/hosted/?token=7f2d945acba48d32190f67&itemSKU1=UMOX-PBR-25&itemDescription1=Personalized+digital+beauty+report+based+on+the+customer%27s+preferences%2C+goals%2C+current+products+and+optional+photo+submission%2C+with+tailored+beauty%2C+product%2C+makeup+and+style+recommendations.&itemQuantity1=1&itemPrice1=25&amountHash=89b235c0f348544a11785f0a759c73a63c2612f932a615c020cfa53ad1ca1e52&itemPriceHash1=89b235c0f348544a11785f0a759c73a63c2612f932a615c020cfa53ad1ca1e52"
  },
  {
    icon: UserCheck,
    sku: "PREMIUM_CONSULTATION_50",
    name: "Premium AI Beauty Consultation",
    price: "CA$50",
    amountCents: 5_000,
    tagline: "One consultation / one-time purchase",
    description:
      "Our most detailed personalized beauty service, combining AI-assisted analysis with customized beauty, product and style recommendations.",
    customerProvides: [
      "Your background and beauty goals",
      "Specific beauty questions you want answered",
      "Product and category recommendations requested",
      "Makeup and style suggestions desired",
      "Photo upload (optional) for deeper personalization"
    ],
    delivery: "Delivery: Within 36–48 hours. Delivered digitally by email.",
    cta: "Start Consultation — CA$50",
    helcimUrl:
      "https://umox-beauty.myhelcim.com/hosted/?token=58a871e1adff85ffe3496f&itemSKU1=UMOX-PABC-50&itemDescription1=One-time+personalized+AI-assisted+beauty+consultation+with+detailed+beauty%2C+product%2C+makeup+and+style+recommendations+based+on+the+customer%27s+goals%2C+preferences%2C+questions+and+optional+photo+submission.&itemQuantity1=1&itemPrice1=50&amountHash=a99210875f112a6e8ab130a4a4fb700a903c05dfe49bc3c4ec22ce3827cb20be&itemPriceHash1=a99210875f112a6e8ab130a4a4fb700a903c05dfe49bc3c4ec22ce3827cb20be"
  }
];

const howItWorks = [
  {
    step: "01",
    title: "Choose Your Service",
    body: "Select the level of personalized beauty guidance you want."
  },
  {
    step: "02",
    title: "Submit Your Information",
    body: "Complete a short questionnaire after purchase and optionally upload photos."
  },
  {
    step: "03",
    title: "Receive by Email",
    body: "Your personalized guide, report or consultation is prepared and delivered digitally by email within the stated delivery window."
  }
];

const trustStrip = [
  { icon: Shield, label: "Operated by a Canadian company" },
  { icon: Lock, label: "Secure payment processing" },
  { icon: CreditCard, label: "One-time purchase only" },
  { icon: Mail, label: "Digital delivery by email" }
];

const faqs = [
  {
    q: "Do I need to upload a photo?",
    a: "No. Photo upload is optional. You can receive recommendations based entirely on the information you provide."
  },
  {
    q: "Is this a subscription?",
    a: "No. All current services are one-time purchases."
  },
  {
    q: "How long does delivery take?",
    a: "Beauty Starter Guide: within 2–4 hours. Personalized Beauty Report: within 24–36 hours. Premium AI Beauty Consultation: within 36–48 hours. All services are delivered digitally by email."
  },
  {
    q: "How will I receive my service?",
    a: "Your personalized guide, report or consultation will be delivered digitally to the email address provided with your order within the stated delivery window."
  },
  {
    q: "What payment methods can I use?",
    a: "Secure online payments are processed by Helcim. You may pay securely online using credit or debit card payment options at checkout."
  },
  {
    q: "Are recommendations medical advice?",
    a: "No. UMOX Beauty provides general beauty, cosmetic and style recommendations and does not provide medical diagnosis or medical treatment."
  }
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <section className="space-y-8">
        <div className="space-y-6 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
            Online beauty digital services
          </p>
          <h1 className="mx-auto max-w-4xl text-4xl font-semibold tracking-tight text-ink md:text-6xl">
            Personalized Beauty Guidance, Made Simple
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-8 text-zinc-600 md:text-lg">
            Get personalized beauty recommendations, digital guides and AI-assisted beauty
            insights based on your preferences, goals and personal style.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/support#service-checkout"
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white"
            >
              Choose a Service
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-ink"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-20">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
            What we offer
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Beauty services built around you
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {valueProps.map((item) => (
            <Card key={item.title} className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft">
                <item.icon className="h-5 w-5 text-brand" />
              </div>
              <p className="mt-5 text-base font-semibold text-ink">{item.title}</p>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="services" className="mt-24 scroll-mt-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
            Our services
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Choose the service that fits you
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
            Every service is delivered digitally. All purchases are one-time — no subscription, no
            recurring charges.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {services.map((svc) => (
            <Card
              key={svc.sku}
              className={`relative flex flex-col p-7 ${
                svc.featured ? "ring-2 ring-brand shadow-xl shadow-brand/10" : ""
              }`}
            >
              {svc.featured ? (
                <div className="absolute right-6 top-0 -translate-y-1/2 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                  Most popular
                </div>
              ) : null}
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft">
                <svc.icon className="h-5 w-5 text-brand" />
              </div>
              <p className="mt-5 text-sm font-semibold text-brand">{svc.tagline}</p>
              <h3 className="mt-1 text-xl font-semibold text-ink">{svc.name}</h3>
              <p className="mt-4 text-4xl font-semibold tracking-tight text-ink">
                {svc.price}
              </p>
              <p className="mt-4 text-sm leading-7 text-zinc-600">{svc.description}</p>
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  You&apos;ll provide
                </p>
                <ul className="mt-2 space-y-2">
                  {svc.customerProvides.map((row) => (
                    <li key={row} className="flex items-start gap-2 text-sm text-zinc-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-brand" />
                      <span className="leading-6">{row}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex items-start gap-2 text-sm text-zinc-600">
                <FileText className="mt-0.5 h-4 w-4 flex-none text-zinc-400" />
                <span className="leading-6">{svc.delivery}</span>
              </div>
              <a
                href={svc.helcimUrl}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white"
                rel="noopener"
              >
                {svc.cta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </Card>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mt-24 scroll-mt-24">
        <Card className="p-8 md:p-10">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
              Simple process
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              How It Works
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {howItWorks.map((item) => (
              <div key={item.step} className="space-y-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-sm font-semibold text-brand">
                  {item.step}
                </div>
                <p className="text-base font-semibold text-ink">{item.title}</p>
                <p className="text-sm leading-7 text-zinc-600">{item.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-black/5 bg-zinc-50/60 px-5 py-4 text-sm text-zinc-700">
              <ImageIcon className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <span className="leading-6">
                Photo upload is always optional. Recommendations work perfectly with text information alone.
              </span>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-black/5 bg-zinc-50/60 px-5 py-4 text-sm text-zinc-700">
              <CreditCard className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <span className="leading-6">
                Secure online payments are processed by Helcim. Credit and debit card payments available.
              </span>
            </div>
          </div>
        </Card>
      </section>

      <section id="faq" className="mt-24 scroll-mt-24">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">FAQ</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Frequently asked questions
          </h2>
        </div>
        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((item) => (
            <Card key={item.q} className="p-5">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <HelpCircle className="mt-0.5 h-4 w-4 flex-none text-brand" />
                    <span className="text-sm font-semibold text-ink">{item.q}</span>
                  </div>
                  <ChevronDown className="h-4 w-4 flex-none text-zinc-500 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 pl-7 text-sm leading-7 text-zinc-600">{item.a}</p>
              </details>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {trustStrip.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-black/5 bg-white px-4 py-5 text-center"
            >
              <item.icon className="h-5 w-5 text-brand" />
              <span className="text-xs font-medium text-zinc-700">{item.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-black/5 bg-white p-5 text-center text-xs leading-6 text-zinc-500">
          Umox Beauty digital services are one-time purchases delivered electronically. Before purchasing, review the{" "}
          <Link href="/legal/refund-policy" className="underline underline-offset-2 hover:text-ink">
            refund policy
          </Link>{" "}
          and{" "}
          <Link href="/legal/terms-of-use" className="underline underline-offset-2 hover:text-ink">
            terms of service
          </Link>
          . If you have any questions about a purchased service, contact us at any time.
        </div>
      </section>
    </div>
  );
}
