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
  Mail
} from "lucide-react";
import type { PaymentGatewayName } from "@prisma/client";

import { Card } from "@/components/ui/card";
import { SupportCheckoutForm } from "@/components/support/support-checkout-form";

export type ServiceSku =
  | "STARTER_GUIDE_10"
  | "PERSONALIZED_REPORT_25"
  | "PREMIUM_CONSULTATION_50";

const trustItems = [
  { icon: Shield, label: "Operated by a Canadian company" },
  { icon: Lock, label: "Secure processing" },
  { icon: CreditCard, label: "One-time CAD payment" },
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
      "https://umox-beauty.myhelcim.com/hosted/?token=7f2d945acba48d32190f67&itemSKU1=UMOX-PBR-25&itemDescription1=Personalized+digital+beauty+report+based+on+the+customer%27s+preferences%2C+goals%2C+current+products+and+optional+photo+submission%2C+with+tailored+beauty%2C+product%2C+makeup+and+style+recommendations.&itemQuantity1=1&itemPrice1=25&amountHash=89b235c0f348544a11785f0a759c73a63c2612f932a615c020cfa53ad1ca1e52&itemPriceHash1=89b235c0f348544a11785f0a759c73a63c2612f932a615c020cfa53ad1ca1e52"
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
              Services
            </p>
            <h1
              id="service-checkout"
              className="mt-3 text-4xl font-semibold tracking-tight text-ink"
            >
              Choose your beauty service
            </h1>
            <p className="mt-4 text-base leading-8 text-zinc-600">
              Select a service below to begin. All services are one-time digital purchases.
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
              <Card key={svc.sku} id={`sku-${svc.sku}`} className="p-6 scroll-mt-28">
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

        <div id="service-form" className="scroll-mt-28">
          {props.anyGatewayReady ? (
            <SupportCheckoutForm
              presetAmounts={props.presetAmounts}
              initialGateway={props.initialGateway}
              minAmountCents={props.minAmountCents}
              maxAmountCents={props.maxAmountCents}
            />
          ) : (
            <Card className="flex flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100">
                <CreditCard className="h-5 w-5 text-zinc-500" />
              </div>
              <p className="mt-6 text-base font-semibold text-ink">
                Online checkout is currently being prepared.
              </p>
              <p className="mt-2 text-sm leading-7 text-zinc-500">Please check back soon.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
