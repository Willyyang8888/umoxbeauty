import { contentSettingsSchema, gatewaySettingsSchema } from "@/features/support/schema";

describe("admin settings validation", () => {
  it("accepts valid gateway settings", () => {
    const parsed = gatewaySettingsSchema.parse({
      defaultGateway: "STRIPE",
      stripeEnabled: true,
      monerisEnabled: false,
      paypalEnabled: false,
      environment: "test",
      minAmount: 1000,
      maxAmount: 200000,
      defaultCurrency: "CAD",
      presetAmounts: [1000, 2500, 5000]
    });

    expect(parsed.defaultGateway).toBe("STRIPE");
  });

  it("accepts valid content settings", () => {
    const parsed = contentSettingsSchema.parse({
      siteName: "Umox Beauty",
      legalCompanyName: "1498780 B.C. LTD.",
      supportLabel: "Services",
      homepageTitle: "Personalized Beauty Guidance, Made Simple",
      homepageSubtitle:
        "Get personalized beauty recommendations, digital guides and AI-assisted beauty insights based on your preferences, goals and personal style.",
      projectPurpose:
        "To deliver personalized digital beauty services including AI-assisted recommendations, digital guides, personalized reports and online beauty consultations.",
      fundUsageDescription:
        "Service revenue is used for day-to-day operations, platform hosting, AI tooling, product improvements, payment processing and customer support.",
      supportEmail: "yzyzoey19960105@outlook.com",
      registeredAddress: "4837 Gilpin Ct, Burnaby, BC V5G 3A2, Canada",
      businessNumber: "752706424BC0001",
      contactPhone: ""
    });

    expect(parsed.supportLabel).toBe("Services");
  });
});
