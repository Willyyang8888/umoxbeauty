import { NextResponse } from "next/server";

import { PayPalGateway } from "@/features/payments/gateways/paypal-gateway";
import { handlePayPalWebhookEvent } from "@/server/services/support-service";

export async function POST(request: Request) {
  const signature = request.headers.get("paypal-transmission-sig");

  if (!signature) {
    return NextResponse.json({ error: "Missing PayPal signature." }, { status: 400 });
  }

  try {
    const payload = await request.text();
    const gateway = new PayPalGateway();
    const event = await gateway.verifyWebhook(payload, signature);

    await handlePayPalWebhookEvent({
      eventId: event.eventId,
      eventType: event.eventType,
      payload: event.payload as Record<string, unknown>
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook processing failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
