import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Shield,
  Lock,
  CreditCard,
  FileText,
  ClipboardList,
  UserCheck,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  Mail,
  Heart,
  Clock
} from "lucide-react";

import { Card } from "@/components/ui/card";

const valueProps = [
  {
    icon: Sparkles,
    title: "Personalized to you",
    body: "Every guide, report and consultation is tailored to your individual skin type, preferences, goals and lifestyle — no one-size-fits-all advice."
  },
  {
    icon: Shield,
    title: "Practical & actionable",
    body: "Receive clear, specific beauty recommendations across product categories, makeup application, skincare routines and styling choices."
  },
  {
    icon: Heart,
    title: "Fast digital delivery",
    body: "Delivered in hours, not weeks. Your personalized service is sent directly to your inbox within the stated delivery window."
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
    title: "Choose a Beauty Service",
    body: "Select the Starter Guide, Personalized Report or Premium Consultation that matches your needs and budget."
  },
  {
    step: "02",
    title: "Share Your Preferences",
    body: "Answer a short beauty questionnaire. Uploading photos is optional — you can receive excellent results without sharing any images."
  },
  {
    step: "03",
    title: "Pay & Receive by Email",
    body: "Complete secure checkout by card via Helcim. Your personalized digital service is delivered by email within the stated delivery window."
  }
];

const beforeAfterSlides = [
  {
    label: "Skincare & Routine",
    beforeBg: "bg-amber-100",
    afterBg: "bg-emerald-50"
  },
  {
    label: "Makeup & Product",
    beforeBg: "bg-rose-100",
    afterBg: "bg-zinc-50"
  },
  {
    label: "Styling & Looks",
    beforeBg: "bg-violet-100",
    afterBg: "bg-amber-50"
  }
];

const styleLooks = [
  { name: "Skincare Routines", icon: Shield, desc: "Step-by-step routines matched to your skin type, concerns and lifestyle." },
  { name: "Product Picks", icon: Sparkles, desc: "Category-specific product recommendations including dupes and budget options." },
  { name: "Makeup Advice", icon: Heart, desc: "Application techniques, shade matching and looks tailored to your features." },
  { name: "Style Guidance", icon: FileText, desc: "Makeup, hair and styling suggestions to complement your preferences." },
  { name: "AI-Assisted", icon: UserCheck, desc: "Enhanced with AI analysis, quality-checked for practical, safe recommendations." },
  { name: "Digital Delivery", icon: Mail, desc: "Every service is delivered as a shareable digital document by email." }
];

const trustStrip = [
  { icon: Shield, label: "Operated by a Canadian company" },
  { icon: Lock, label: "Secure Helcim payment processing" },
  { icon: CreditCard, label: "One-time purchase only" },
  { icon: Mail, label: "Digital delivery by email" }
];

const faqs = [
  {
    q: "What beauty information do I need to provide?",
    a: "It depends on the service. The Starter Guide asks for basic beauty preferences, skin and makeup goals and style direction. The Personalized Report and Premium Consultation can optionally include age range, current products used, specific concerns and photo uploads for deeper personalization."
  },
  {
    q: "Is photo upload required?",
    a: "No. Photo upload is completely optional for the Personalized Beauty Report and Premium AI Beauty Consultation. You can receive a high-quality personalized service without uploading any photos at all."
  },
  {
    q: "Who prepares my beauty guide or report?",
    a: "Umox Beauty services combine AI-assisted analysis with quality checking to ensure the recommendations are practical, safe and appropriate to the information you provide."
  },
  {
    q: "Can I request answers to specific beauty questions?",
    a: "Yes. The Premium AI Beauty Consultation is specifically designed so you can list specific beauty questions you would like answered, and request tailored product or category recommendations."
  },
  {
    q: "How long does delivery take?",
    a: "Beauty Starter Guide: within 2–4 hours. Personalized Beauty Report: within 24–36 hours. Premium AI Beauty Consultation: within 36–48 hours. All services are delivered digitally by email."
  },
  {
    q: "What payment methods can I use?",
    a: "Secure online payments are processed by Helcim. You may pay securely online using credit or debit card payment options at checkout."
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
            Personalized digital beauty services, delivered to your inbox.
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-8 text-zinc-600 md:text-lg">
            Umox Beauty provides personalized digital beauty guides, reports and AI-assisted beauty consultation services directly to customers. Delivered digitally by email.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="#services"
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
            Why Umox Beauty
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Personalized beauty services, delivered digitally.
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

      <section id="examples" className="mt-24 scroll-mt-24">
        <Card className="p-8 md:p-10">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
              What we cover
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              Three beauty service areas, personalized for you
            </h2>
          </div>
          <div className="space-y-8">
            {beforeAfterSlides.map((slide, idx) => (
              <div key={slide.label} className="space-y-3">
                <p className="text-sm font-semibold text-ink">{slide.label}</p>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-black/5 ${slide.beforeBg}`}>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="rounded-lg bg-black/10 px-4 py-2 text-xs font-medium text-zinc-700">
                          {slide.label} service area
                        </div>
                      </div>
                      <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-zinc-700 shadow-sm">
                        Your input
                      </div>
                    </div>
                    <p className="text-xs text-zinc-500">
                      You share your beauty preferences, goals and optional notes.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-black/5 ${slide.afterBg}`}>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="rounded-lg bg-black/5 px-4 py-2 text-xs font-medium text-zinc-700">
                          Umox Beauty personalized delivery
                        </div>
                      </div>
                      <div className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white shadow-sm">
                        Delivered
                      </div>
                    </div>
                    <p className="text-xs text-zinc-500">
                      Personalized recommendations delivered digitally by email within the stated delivery window.
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="mt-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
            What you receive
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Six ways our services help you look and feel your best
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
            Every Umox Beauty service combines personalized recommendations across the areas below. Mix and match requests based on what matters to you most.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {styleLooks.map((look) => (
            <Card key={look.name} className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft">
                <look.icon className="h-5 w-5 text-brand" />
              </div>
              <p className="mt-5 text-base font-semibold text-ink">{look.name}</p>
              <p className="mt-2 text-sm leading-7 text-zinc-600">{look.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="services" className="mt-24 scroll-mt-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
            Pricing
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
            Three service tiers to match your needs
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
            Every service is delivered digitally. All purchases are one-time — no subscription, no recurring charges.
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
                  Most Popular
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
                <Clock className="mt-0.5 h-4 w-4 flex-none text-zinc-400" />
                <span className="leading-6">{svc.delivery}</span>
              </div>
              <a
                href={svc.helcimUrl}
                rel="noopener"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white"
              >
                {svc.cta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </Card>
          ))}
        </div>

        <Card className="mt-6 flex flex-col gap-5 p-7 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-brand-soft">
              <CreditCard className="h-5 w-5 text-brand" />
            </div>
            <div>
              <p className="text-sm font-semibold text-brand">You choose the amount</p>
              <h3 className="mt-1 text-xl font-semibold text-ink">Custom Amount</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-600">
                Have a different budget or request in mind? Enter any amount from CA$1 to CA$500 and pay securely by card via Helcim.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="text-2xl font-semibold tracking-tight text-ink">CA$1 – CA$500</p>
            <a
              href="https://umox-beauty.myhelcim.com/hosted/?token=01e1a8ab68c7c72f78f62f"
              rel="noopener"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white md:w-auto"
            >
              Pay a Custom Amount
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </Card>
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
              <Shield className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <span className="leading-6">
                Photo upload is optional. You can receive excellent personalized results by sharing your beauty preferences, goals and notes, or add photos for deeper personalization.
              </span>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-black/5 bg-zinc-50/60 px-5 py-4 text-sm text-zinc-700">
              <CreditCard className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <span className="leading-6">
                Secure online payments are processed by Helcim. Credit and debit card payments available. One-time purchase only.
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
          Umox Beauty services are one-time purchases delivered electronically. Before purchasing, review the{" "}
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
