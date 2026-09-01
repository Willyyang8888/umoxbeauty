import { env } from "@/lib/env";
import { getSiteContent } from "@/lib/content";
import { getSupportPageGatewayOptions } from "@/server/services/support-service";
import { ServicesCheckoutClient } from "./page-client";

export default async function ServicesCheckoutPage() {
  const content = await getSiteContent();
  const gatewayOptions = await getSupportPageGatewayOptions();
  const presetAmounts = Array.isArray(content.presetAmounts)
    ? (content.presetAmounts as number[])
    : [0, 2900, 5900, 9900];

  const anyGatewayReady = Boolean(env.PAYPAL_CLIENT_ID) || Boolean(env.STRIPE_PUBLISHABLE_KEY);

  return (
    <ServicesCheckoutClient
      presetAmounts={presetAmounts}
      initialGateway={gatewayOptions.defaultGateway}
      minAmountCents={gatewayOptions.minAmountCents}
      maxAmountCents={gatewayOptions.maxAmountCents}
      anyGatewayReady={anyGatewayReady}
    />
  );
}
