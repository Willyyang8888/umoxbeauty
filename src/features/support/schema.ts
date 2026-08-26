import { z } from "zod";

export const minAmountCents = 100;
export const maxAmountCents = 200_000;
export const presetAmounts = [1_000, 2_500, 5_000];

export type ServiceSku = "STARTER_GUIDE_10" | "PERSONALIZED_REPORT_25" | "PREMIUM_CONSULTATION_50";
export const SERVICE_SKU_AMOUNT_CENTS: Record<ServiceSku, number> = {
  STARTER_GUIDE_10: 1_000,
  PERSONALIZED_REPORT_25: 2_500,
  PREMIUM_CONSULTATION_50: 5_000
};
export const SERVICE_SKU_LABEL: Record<ServiceSku, string> = {
  STARTER_GUIDE_10: "Beauty Starter Guide",
  PERSONALIZED_REPORT_25: "Personalized Beauty Report",
  PREMIUM_CONSULTATION_50: "Premium AI Beauty Consultation"
};

export function skuFromAmount(amountCents: number): ServiceSku | null {
  if (amountCents === SERVICE_SKU_AMOUNT_CENTS.STARTER_GUIDE_10) return "STARTER_GUIDE_10";
  if (amountCents === SERVICE_SKU_AMOUNT_CENTS.PERSONALIZED_REPORT_25) return "PERSONALIZED_REPORT_25";
  if (amountCents === SERVICE_SKU_AMOUNT_CENTS.PREMIUM_CONSULTATION_50) return "PREMIUM_CONSULTATION_50";
  return null;
}

export const questionnaireSchema = z.object({
  beautyGoals: z.string().trim().max(2000).optional().or(z.literal("")),
  preferences: z.string().trim().max(2000).optional().or(z.literal("")),
  additionalInformation: z.string().trim().max(4000).optional().or(z.literal("")),
  ageRange: z.string().trim().max(60).optional().or(z.literal("")),
  currentProducts: z.string().trim().max(4000).optional().or(z.literal("")),
  specificQuestions: z.string().trim().max(4000).optional().or(z.literal("")),
  desiredStyle: z.string().trim().max(2000).optional().or(z.literal("")),
  skinConcerns: z.string().trim().max(2000).optional().or(z.literal("")),
  makeupPreferences: z.string().trim().max(2000).optional().or(z.literal("")),
  personalStyle: z.string().trim().max(2000).optional().or(z.literal("")),
  photoUploaded: z.boolean().default(false)
});

export const checkoutSchema = z.object({
  amount: z.number().int().min(minAmountCents).max(maxAmountCents),
  currency: z.literal("CAD"),
  donorName: z.string().trim().min(0).max(120).default("Customer"),
  donorEmail: z.string().trim().min(0).max(160).default(""),
  isAnonymous: z.boolean().default(false),
  message: z.string().trim().max(500).optional().or(z.literal("")),
  termsAccepted: z.literal(true),
  preferredGateway: z.enum(["STRIPE", "MONERIS", "PAYPAL"]).optional(),
  serviceSku: z.enum(["STARTER_GUIDE_10", "PERSONALIZED_REPORT_25", "PREMIUM_CONSULTATION_50"]).optional()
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
  minAmount: z.number().int().min(100),
  maxAmount: z.number().int().max(1_000_000),
  defaultCurrency: z.literal("CAD"),
  presetAmounts: z.array(z.number().int().positive()).min(1).max(6)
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
