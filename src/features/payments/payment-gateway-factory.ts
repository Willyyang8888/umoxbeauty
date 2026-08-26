import { PaymentGatewayName } from "@prisma/client";

import { MonerisGateway } from "@/features/payments/gateways/moneris-gateway";
import { PayPalGateway } from "@/features/payments/gateways/paypal-gateway";
import { StripeGateway } from "@/features/payments/gateways/stripe-gateway";
import type { PaymentGateway } from "@/features/payments/types";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

type GatewaySummary = {
  defaultGateway: PaymentGatewayName;
  enabledGateways: PaymentGatewayName[];
  stripeEnabled: boolean;
  monerisEnabled: boolean;
  paypalEnabled: boolean;
};

export async function getGatewaySummary(): Promise<GatewaySummary> {
  try {
    const configs = await prisma.gatewayConfiguration.findMany();

    const stripeFromDb = configs.some((item) => item.gateway === PaymentGatewayName.STRIPE && item.enabled);
    const monerisFromDb = configs.some((item) => item.gateway === PaymentGatewayName.MONERIS && item.enabled);
    const paypalFromDb = configs.some((item) => item.gateway === PaymentGatewayName.PAYPAL && item.enabled);

    const stripeEnabled = stripeFromDb || Boolean(env.STRIPE_SECRET_KEY);
    const monerisEnabled = monerisFromDb || Boolean(env.MONERIS_STORE_ID && env.MONERIS_ENVIRONMENT !== "test");
    const paypalEnabled = paypalFromDb;

    const mergedConfigs = [...configs];
    if (!configs.some((c) => c.gateway === PaymentGatewayName.STRIPE && stripeEnabled) && stripeEnabled) {
      mergedConfigs.push({ gateway: PaymentGatewayName.STRIPE, enabled: true, isDefault: true } as any);
    }
    if (!configs.some((c) => c.gateway === PaymentGatewayName.MONERIS && monerisEnabled) && monerisEnabled) {
      mergedConfigs.push({ gateway: PaymentGatewayName.MONERIS, enabled: true, isDefault: false } as any);
    }

    const defaultConfig =
      mergedConfigs.find((item) => item.isDefault && item.enabled) ||
      (stripeEnabled ? { gateway: PaymentGatewayName.STRIPE } : undefined) ||
      (monerisEnabled ? { gateway: PaymentGatewayName.MONERIS } : undefined) ||
      (paypalEnabled ? { gateway: PaymentGatewayName.PAYPAL } : undefined);

    const enabledGateways = [
      stripeEnabled ? PaymentGatewayName.STRIPE : undefined,
      monerisEnabled ? PaymentGatewayName.MONERIS : undefined,
      paypalEnabled ? PaymentGatewayName.PAYPAL : undefined
    ].filter(Boolean) as PaymentGatewayName[];

    if (defaultConfig) {
      return {
        defaultGateway: defaultConfig.gateway,
        enabledGateways,
        stripeEnabled,
        monerisEnabled,
        paypalEnabled
      };
    }
  } catch {
    // Fallback below
  }

  if (env.STRIPE_SECRET_KEY) {
    return {
      defaultGateway: PaymentGatewayName.STRIPE,
      enabledGateways: [
        PaymentGatewayName.STRIPE,
        ...(env.MONERIS_STORE_ID ? [PaymentGatewayName.MONERIS] : [])
      ],
      stripeEnabled: true,
      monerisEnabled: Boolean(env.MONERIS_STORE_ID),
      paypalEnabled: false
    };
  }

  return {
    defaultGateway: PaymentGatewayName.STRIPE,
    enabledGateways: [PaymentGatewayName.STRIPE],
    stripeEnabled: true,
    monerisEnabled: false,
    paypalEnabled: false
  };
}

export async function getDefaultGateway(): Promise<PaymentGatewayName> {
  const summary = await getGatewaySummary();
  return summary.defaultGateway;
}

export async function resolveCheckoutGateway(
  preferredGateway?: PaymentGatewayName
): Promise<PaymentGatewayName> {
  const summary = await getGatewaySummary();
  const requested = preferredGateway ?? summary.defaultGateway;

  if (!summary.enabledGateways.includes(requested)) {
    throw new Error("The selected payment gateway is currently unavailable.");
  }

  if (requested === PaymentGatewayName.STRIPE && !env.STRIPE_SECRET_KEY) {
    throw new Error("Stripe is enabled but not fully configured.");
  }

  if (requested === PaymentGatewayName.PAYPAL && !env.PAYPAL_CLIENT_ID) {
    throw new Error("PayPal is enabled but not fully configured.");
  }

  if (requested === PaymentGatewayName.MONERIS && env.MONERIS_ENVIRONMENT !== "test" && !env.MONERIS_STORE_ID) {
    throw new Error("Moneris is enabled but not fully configured.");
  }

  return requested;
}

export async function createPaymentGateway(preferredGateway?: PaymentGatewayName): Promise<PaymentGateway> {
  const gateway = preferredGateway ?? (await getDefaultGateway());

  if (gateway === PaymentGatewayName.MONERIS) {
    return new MonerisGateway();
  }

  if (gateway === PaymentGatewayName.PAYPAL) {
    return new PayPalGateway();
  }

  return new StripeGateway();
}
