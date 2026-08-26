import { prisma } from "@/lib/prisma";

const BRAND_SUPPORT_EMAIL = "support@umoxbeauty.com";
const FALLBACK_SUPPORT_EMAIL = "yzyzoey19960105@outlook.com";

function resolveSupportEmail(): string {
  const envOverride = process.env.BRAND_SUPPORT_EMAIL;
  if (envOverride) {
    return envOverride;
  }
  const useBrand = process.env.USE_BRAND_SUPPORT_EMAIL === "true";
  return useBrand ? BRAND_SUPPORT_EMAIL : FALLBACK_SUPPORT_EMAIL;
}

export const defaultLegalPlaceholders = {
  LEGAL_COMPANY_NAME: "1498780 B.C. LTD.",
  BUSINESS_NUMBER: "752706424BC0001",
  REGISTERED_ADDRESS: "4837 Gilpin Ct, Burnaby, BC V5G 3A2, Canada",
  SUPPORT_EMAIL: resolveSupportEmail(),
  CONTACT_PHONE: "",
  PROJECT_PURPOSE:
    "To operate Umox Beauty as a digital beauty service platform delivering personalized beauty recommendations, beauty guides, digital beauty reports, and online beauty consultation services to customers across Canada.",
  FUND_USAGE_DESCRIPTION:
    "Revenue from digital beauty services is used to operate the Umox Beauty platform, maintain secure payment processing, deliver digital customer services, host recommendation systems, and cover related legal, accounting, and administrative operating costs."
};

const defaultSiteContent = {
  id: "default-site-content",
  siteName: "Umox Beauty",
  supportLabel: "Services",
  defaultCurrency: "CAD",
  presetAmounts: [1000, 2500, 5000],
  legalPlaceholders: defaultLegalPlaceholders,
  homepageContent: {
    title: "Personalized Beauty Guidance, Made Simple",
    subtitle:
      "Get personalized beauty recommendations, digital guides and AI-assisted beauty insights based on your preferences, goals and personal style."
  },
  emailTemplates: {
    receiptSubject: "Your Umox Beauty order confirmation"
  },
  createdAt: new Date(),
  updatedAt: new Date()
};

export async function getSiteContent() {
  if (!process.env.DATABASE_URL) {
    return defaultSiteContent;
  }

  try {
    const settings = await prisma.siteContentSettings.findFirst();

    if (settings) {
      return settings;
    }
  } catch {
    // Database may not be configured during initial local setup.
  }

  return defaultSiteContent;
}

export function hasMissingLegalPlaceholders(placeholders: Record<string, string>) {
  return Object.values(placeholders).some((value) => value.startsWith("["));
}
