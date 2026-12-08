import { NextResponse } from "next/server";

import { checkoutSchema, resolveOfficialPackage } from "@/features/support/schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { createCheckoutSession } from "@/server/services/support-service";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const ua = request.headers.get("user-agent") ?? "";

  const rate = checkRateLimit(`checkout:${ip}`, 10, 60_000);

  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  try {
    const body = await request.json();

    const packageId = body.packageId || body.serviceSku;
    if (packageId) {
      const resolved = resolveOfficialPackage(packageId);
      if (resolved) {
        (body as any).amount = resolved.priceCents;
        (body as any).serviceSku = resolved.sku;
      }
    }

    const input = checkoutSchema.parse(body);

    const resolvedPackage = input.serviceSku ? resolveOfficialPackage(input.serviceSku) : null;
    const isFreeOrder =
      (body.isFreePreview === true) ||
      (resolvedPackage?.isFree === true) ||
      (input.isFreePreview === true);

    if (isFreeOrder) {
      if (resolvedPackage && resolvedPackage.isFree !== true) {
        return NextResponse.json(
          { error: "Invalid free preview package." },
          { status: 400 }
        );
      }

      const normalizedEmail = (input.customerEmail || "").trim().toLowerCase();

      if (normalizedEmail) {
        const emailRate = checkRateLimit(
          `freepreview:email:${normalizedEmail}`,
          1,
          24 * 60 * 60 * 1000
        );
        if (!emailRate.allowed) {
          return NextResponse.json(
            {
              error:
                "Free preview limit reached for this email/IP. Please try again later or choose a paid package."
            },
            { status: 429 }
          );
        }
      }

      const ipRate = checkRateLimit(
        `freepreview:ip:${ip}`,
        3,
        24 * 60 * 60 * 1000
      );
      if (!ipRate.allowed) {
        return NextResponse.json(
          {
            error:
              "Free preview limit reached for this email/IP. Please try again later or choose a paid package."
          },
          { status: 429 }
        );
      }

      const uaRate = checkRateLimit(
        `freepreview:ua:${ip}|${ua}`,
        5,
        24 * 60 * 60 * 1000
      );
      if (!uaRate.allowed) {
        return NextResponse.json(
          {
            error:
              "Free preview limit reached for this email/IP. Please try again later or choose a paid package."
          },
          { status: 429 }
        );
      }
    }

    const session = await createCheckoutSession({
      ...input,
      donorName: input.customerName,
      donorEmail: input.customerEmail,
      isAnonymous: !input.customerEmail.trim()
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create checkout session.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
