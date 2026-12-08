"use client";

import Link from "next/link";
import {
  Shield,
  Lock,
  CreditCard,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  ClipboardList,
  UserCheck,
  Sparkles,
  Mail
} from "lucide-react";
import type { PaymentGatewayName } from "@prisma/client";

import { Card } from "@/components/ui/card";

export type ServiceSku =
  | "STARTER_GUIDE_10"
  | "PERSONALIZED_REPORT_25"
  | "PREMIUM_CONSULTATION_50"
  | "CUSTOM_AMOUNT";

const trustItems = [
  { icon: Shield, label: "Canadian company operated" },
  { icon: Lock, label: "Secure Helcim processing" },
  { icon: CreditCard, label: "One-time service purchase" },
  { icon: Mail, label: "Digital delivery by email" }
];

export interface ServiceItem {
  sku: ServiceSku;
  name: string;
  price: string;
  amountCents: number;
  tagline: string;
  icon: typeof FileText;
  description: string;
  bullets: string[];
  delivery: string;
  cta: string;
  helcimUrl: string;
  featured?: boolean;
}

const services: ServiceItem[] = [
  {
    sku: "STARTER_GUIDE_10",
    name: "Beauty Starter Guide",
    price: "CA$10",
    amountCents: 1_000,
    tagline: "One-time purchase",
    icon: FileText,
    description:
      "A simple personalized digital beauty guide with practical tips, product categories and beauty recommendations based on your preferences.",
    bullets: [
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
    sku: "PERSONALIZED_REPORT_25",
    name: "Personalized Beauty Report",
    price: "CA$25",
    amountCents: 2_500,
    tagline: "One-time personalized report",
    icon: ClipboardList,
    description:
      "Receive a more detailed personalized beauty report based on information you provide about yourself.",
    bullets: [
      "Age range (optional)",
      "Beauty goals and skin concerns",
      "Makeup preferences",
      "Current products used",
      "Personal style",
      "Additional notes"
    ],
    delivery: "Delivery: Within 24–36 hours. Delivered digitally by email.",
    cta: "Get Personalized Report — CA$25",
    helcimUrl:
      "https://umox-beauty.myhelcim.com/hosted/?token=7f2d945acba48d32190f67&itemSKU1=UMOX-PBR-25&itemDescription1=Personalized+digital+beauty+report+based+on+the+customer%27s+preferences%2C+goals%2C+current+products+and+optional+photo+submission%2C+with+tailored+beauty%2C+product%2C+makeup+and+style+recommendations.&itemQuantity1=1&itemPrice1=25&amountHash=89b235c0f348544a11785f0a759c73a63c2612f932a615c020cfa53ad1ca1e52&itemPriceHash1=89b235c0f348544a11785f0a759c73a63c2612f932a615c020cfa53ad1ca1e52",
    featured: true
  },
  {
    sku: "PREMIUM_CONSULTATION_50",
    name: "Premium AI Beauty Consultation",
    price: "CA$50",
    amountCents: 5_000,
    tagline: "One consultation / one-time purchase",
    icon: UserCheck,
    description:
      "Our most detailed personalized beauty service, combining AI-assisted analysis with customized beauty, product and style recommendations.",
    bullets: [
      "Describe yourself and your goals",
      "Upload photos optionally",
      "Explain specific beauty questions",
      "Ask for product/category recommendations",
      "Ask for makeup/style suggestions"
    ],
    delivery: "Delivery: Within 36–48 hours. Delivered digitally by email.",
    cta: "Start Consultation — CA$50",
    helcimUrl:
      "https://umox-beauty.myhelcim.com/hosted/?token=58a871e1adff85ffe3496f&itemSKU1=UMOX-PABC-50&itemDescription1=One-time+personalized+AI-assisted+beauty+consultation+with+detailed+beauty%2C+product%2C+makeup+and+style+recommendations+based+on+the+customer%27s+goals%2C+preferences%2C+questions+and+optional+photo+submission.&itemQuantity1=1&itemPrice1=50&amountHash=a99210875f112a6e8ab130a4a4fb700a903c05dfe49bc3c4ec22ce3827cb20be&itemPriceHash1=a99210875f112a6e8ab130a4a4fb700a903c05dfe49bc3c4ec22ce3827cb20be"
  },
  {
    sku: "CUSTOM_AMOUNT",
    name: "Custom Amount",
    price: "CA$1 – CA$500",
    amountCents: 0,
    tagline: "You choose the amount",
    icon: CreditCard,
    description:
      "Have a different budget or request in mind? Enter any amount from CA$1 to CA$500 and pay securely by card via Helcim.",
    bullets: [
      "Your preferred amount (CA$1–CA$500)",
      "Brief beauty preferences in a short questionnaire",
      "Optional notes about your request"
    ],
    delivery: "Delivery: confirmed by email based on your request.",
    cta: "Pay a Custom Amount",
    helcimUrl:
      "https://umox-beauty.myhelcim.com/hosted/?token=01e1a8ab68c7c72f78f62f"
  }
];

export interface ServicesCheckoutClientProps {
  presetAmounts: number[];
  initialGateway?: PaymentGatewayName;
  minAmountCents: number;
  maxAmountCents: number;
  anyGatewayReady: boolean;
}

export function ServicesCheckoutClient(props: ServicesCheckoutClientProps) {
  const scrollToForm = () => {
    const el = document.getElementById("service-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-brand uppercase">
              Project
            </p>
            <h1
              id="service-checkout"
              className="mt-3 text-4xl font-semibold tracking-tight text-ink"
            >
              Choose a Beauty Service
            </h1>
            <p className="mt-4 text-base leading-8 text-zinc-600">
              Choose a service below. All services are one-time purchases.
              No subscription, no recurring charges.
            </p>
          </div>

          <div className="grid gap-3">
            {trustItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-2xl border border-black/5 bg-zinc-50/60 px-5 py-4"
              >
                <item.icon className="h-4 w-4 text-brand" />
                <span className="text-sm font-medium text-zinc-700">{item.label}</span>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {services.map((svc) => (
              <Card
                key={svc.sku}
                id={`sku-${svc.sku}`}
                className={`p-6 scroll-mt-28 relative ${
                  svc.featured ? "ring-2 ring-brand border-brand" : ""
                }`}
              >
                {svc.featured && (
                  <div className="absolute -top-3 left-6">
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
                      <Sparkles className="h-3 w-3" />
                      Most popular
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-soft">
                      <svc.icon className="h-5 w-5 text-brand" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                        {svc.tagline}
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-ink">{svc.name}</h2>
                      <p className="mt-2 text-sm leading-7 text-zinc-600">{svc.description}</p>
                      <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {svc.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex items-start gap-2 text-sm text-zinc-700"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-brand/80" />
                            <span className="leading-6">{b}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 text-sm leading-6 text-zinc-600">
                        <FileText className="mr-1.5 inline h-4 w-4 -translate-y-0.5 text-zinc-400" />
                        {svc.delivery}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-3 md:items-end">
                    <p className="text-2xl font-semibold tracking-tight text-ink md:text-right">
                      {svc.price}
                    </p>
                    <a
                      href={svc.helcimUrl}
                      rel="noopener"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white"
                    >
                      {svc.cta}
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div id="service-form" className="scroll-mt-28 space-y-6">
          <Card className="p-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand">
                  Secure Checkout
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
                  Pay securely by card via Helcim
                </h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
                    <Shield className="h-3 w-3" />
                    PCI compliant
                  </span>{" "}
                  Secure online payments are processed by Helcim. Credit and debit card payments available. Service delivery times are listed on each service above.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {services.map((svc) => (
                <a
                  key={`helcim-${svc.sku}`}
                  href={svc.helcimUrl}
                  rel="noopener"
                  className="flex flex-col items-center gap-2 rounded-2xl border border-black/5 bg-zinc-50/60 px-5 py-6 text-center transition hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft">
                    <svc.icon className="h-5 w-5 text-brand" />
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-brand">
                    {svc.tagline}
                  </div>
                  <div className="text-lg font-semibold text-ink">{svc.name}</div>
                  <div className="text-sm text-zinc-500">{svc.delivery}</div>
                  <div className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white">
                    {svc.cta}
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </a>
              ))}
            </div>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-black/5 bg-zinc-50/60 px-5 py-4 text-sm text-zinc-700">
              <Shield className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <span className="leading-6">
                Helcim Level 1 PCI DSS compliant checkout. Your card details are processed securely on Helcim servers — never stored by Umox Beauty.
              </span>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-black/5 bg-zinc-50/60 px-5 py-4 text-sm text-zinc-700">
              <Mail className="mt-0.5 h-4 w-4 flex-none text-brand" />
              <span className="leading-6">
                After successful payment, your service confirmation and digital delivery will be sent to the email you enter at Helcim checkout.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
