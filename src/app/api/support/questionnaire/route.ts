import { NextResponse } from "next/server";
import { z } from "zod";

import { questionnaireSchema } from "@/features/support/schema";
import { checkRateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  reference: z.string().trim().min(1).max(40),
  data: questionnaireSchema
});

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const rate = checkRateLimit(`questionnaire:${ip}`, 20, 60_000);

  if (!rate.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  try {
    const raw = await request.json();
    const input = bodySchema.parse(raw);

    const transaction = await prisma.supportTransaction.findUnique({
      where: { publicReference: input.reference },
      select: { id: true, sessionId: true, amount: true, metadata: true, donorEmail: true, donorName: true }
    });

    if (!transaction) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const nextTxMetadata = {
      ...((transaction.metadata as Record<string, unknown> | null) ?? {}),
      questionnaire: {
        ...(input.data as Record<string, unknown>),
        submittedAt: new Date().toISOString()
      }
    };

    const session = await prisma.supportSession.findUnique({
      where: { id: transaction.sessionId },
      select: { id: true, metadata: true }
    });

    await prisma.$transaction([
      prisma.supportTransaction.update({
        where: { id: transaction.id },
        data: { metadata: nextTxMetadata }
      }),
      prisma.supportSession.update({
        where: { id: transaction.sessionId },
        data: {
          metadata: {
            ...(((session?.metadata as Record<string, unknown> | null) ?? {}) ?? {}),
            questionnaire: {
              ...(input.data as Record<string, unknown>),
              submittedAt: new Date().toISOString()
            }
          }
        }
      })
    ]);

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save questionnaire.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
