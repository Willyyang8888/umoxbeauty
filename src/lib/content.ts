import { prisma } from "@/lib/prisma";

const BRAND_SUPPORT_EMAIL = "support@mokimage.com";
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
    "To operate MOK Image as an AI-assisted commercial product photography platform delivering polished product imagery for e-commerce stores, advertisements and social media for customers globally.",
  FUND_USAGE_DESCRIPTION:
    "Revenue from product photography projects is used to operate the MOK Image platform, maintain secure payment processing, deliver digital image generation services, operate AI rendering systems, and cover related legal, accounting, and administrative operating costs."
};

const defaultSiteContent = {
  id: "default-site-content",
  siteName: "MOK Image",
  supportLabel: "Start a Project",
  defaultCurrency: "CAD",
  presetAmounts: [0, 2900, 5900, 9900],
  legalPlaceholders: defaultLegalPlaceholders,
  homepageContent: {
    title: "MOK Image — AI Product Photography for E-commerce",
    subtitle:
      "Turn simple product photos into polished commercial imagery for online stores, ads and social media."
  },
  emailTemplates: {
    receiptSubject: "Your MOK Image order confirmation"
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
