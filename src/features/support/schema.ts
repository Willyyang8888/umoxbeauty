import { z } from "zod";

export const minAmountCents = 0;
export const maxAmountCents = 200_000;
export const presetAmounts = [0, 2_900, 5_900, 9_900];

export type ServiceSku =
  | "FREE_PREVIEW_0"
  | "STARTER_29"
  | "GROWTH_59"
  | "CAMPAIGN_99";
export const SERVICE_SKU_AMOUNT_CENTS: Record<ServiceSku, number> = {
  FREE_PREVIEW_0: 0,
  STARTER_29: 2_900,
  GROWTH_59: 5_900,
  CAMPAIGN_99: 9_900
};
export const SERVICE_SKU_LABEL: Record<ServiceSku, string> = {
  FREE_PREVIEW_0: "Free Preview",
  STARTER_29: "Starter",
  GROWTH_59: "Growth",
  CAMPAIGN_99: "Campaign"
};

export function skuFromAmount(amountCents: number): ServiceSku | null {
  if (amountCents === SERVICE_SKU_AMOUNT_CENTS.FREE_PREVIEW_0) return "FREE_PREVIEW_0";
  if (amountCents === SERVICE_SKU_AMOUNT_CENTS.STARTER_29) return "STARTER_29";
  if (amountCents === SERVICE_SKU_AMOUNT_CENTS.GROWTH_59) return "GROWTH_59";
  if (amountCents === SERVICE_SKU_AMOUNT_CENTS.CAMPAIGN_99) return "CAMPAIGN_99";
  return null;
}

export const projectBriefSchema = z.object({
  productCategory: z.string().trim().min(1).max(200),
  stylePreference: z.enum(["Studio", "Lifestyle", "Luxury", "Minimal", "Nature", "Seasonal"]),
  aspectRatio: z.enum(["1:1", "4:5", "16:9", "3:4"]),
  numberOfImages: z.number().int().min(1).max(25),
  referenceNotes: z.string().trim().max(4000).optional().or(z.literal("")),
  permissionConfirmed: z.literal(true)
});

export const questionnaireSchema = projectBriefSchema.extend({
  stylePreferenceRaw: z.string().trim().max(40).optional().or(z.literal("")),
  aspectRatioRaw: z.string().trim().max(40).optional().or(z.literal("")),
  productName: z.string().trim().max(200).optional().or(z.literal("")),
  brandName: z.string().trim().max(200).optional().or(z.literal("")),
  backgroundPreference: z.string().trim().max(500).optional().or(z.literal("")),
  colorPaletteNotes: z.string().trim().max(500).optional().or(z.literal(""))
});

export const checkoutSchema = z.object({
  amount: z.number().int().min(0).max(maxAmountCents),
  currency: z.literal("CAD"),
  customerName: z.string().trim().min(0).max(120).default("Customer"),
  customerEmail: z.string().trim().min(0).max(160).default(""),
  isFreePreview: z.boolean().default(false),
  message: z.string().trim().max(500).optional().or(z.literal("")),
  termsAccepted: z.literal(true),
  preferredGateway: z.enum(["STRIPE", "MONERIS", "PAYPAL"]).optional(),
  serviceSku: z.enum(["FREE_PREVIEW_0", "STARTER_29", "GROWTH_59", "CAMPAIGN_99"]).optional(),
  projectBrief: projectBriefSchema.optional()
});

export const refundSchema = z.object({
  transactionId: z.string().min(1),
  amount: z.number().int().positive(),
  reason: z.string().trim().min(3).max(240),
  confirm: z.literal(true)
});

export const gatewaySettingsSchema = z.object({
  defaultGateway: z.enum(["STRIPE", "MONERIS", "PAYPAL"]),
  stripeEnabled: z.boolean(),
  monerisEnabled: z.boolean(),
  paypalEnabled: z.boolean(),
  environment: z.enum(["test", "live"]),
  minAmount: z.number().int().min(0),
  maxAmount: z.number().int().max(1_000_000),
  defaultCurrency: z.literal("CAD"),
  presetAmounts: z.array(z.number().int().nonnegative()).min(1).max(6)
});

export const contentSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(120),
  legalCompanyName: z.string().trim().min(2).max(160),
  supportLabel: z.enum(["Services", "Shop", "Book Now", "Purchase"]),
  homepageTitle: z.string().trim().min(10).max(200),
  homepageSubtitle: z.string().trim().min(20).max(400),
  projectPurpose: z.string().trim().min(10).max(500),
  fundUsageDescription: z.string().trim().min(10).max(800),
  supportEmail: z.string().trim().email(),
  registeredAddress: z.string().trim().min(5).max(300),
  businessNumber: z.string().trim().min(2).max(60),
  contactPhone: z.string().trim().min(0).max(40)
});

export function validateAmount(amount: number) {
  return amount >= minAmountCents && amount <= maxAmountCents;
}

export function canRefund(refundableAmount: number, requestedAmount: number) {
  return requestedAmount > 0 && requestedAmount <= refundableAmount;
}

export type OfficialPackage = {
  sku: ServiceSku;
  priceCents: number;
  label: string;
  isFree: boolean;
};

const OFFICIAL_PACKAGES: OfficialPackage[] = [
  { sku: "FREE_PREVIEW_0", priceCents: 0, label: "Free Preview", isFree: true },
  { sku: "STARTER_29", priceCents: 2_900, label: "Starter", isFree: false },
  { sku: "GROWTH_59", priceCents: 5_900, label: "Growth", isFree: false },
  { sku: "CAMPAIGN_99", priceCents: 9_900, label: "Campaign", isFree: false }
];

export function resolveOfficialPackage(packageIdOrSku: string): OfficialPackage | null {
  const normalized = packageIdOrSku.trim().toUpperCase();
  return OFFICIAL_PACKAGES.find((pkg) => pkg.sku === normalized) ?? null;
}
