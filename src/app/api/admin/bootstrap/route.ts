import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { env } from "@/lib/env";
import { createAuditLog } from "@/server/services/audit-service";

const bodySchema = z.object({
  resetToken: z.string().min(1),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(200),
  name: z.string().trim().min(1).max(120).optional().default("Site Admin")
});

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!env.ADMIN_RESET_TOKEN || env.ADMIN_RESET_TOKEN.length < 24) {
    return NextResponse.json(
      { error: "Server not configured. Set ADMIN_RESET_TOKEN (>=24 chars) in environment variables." },
      { status: 500 }
    );
  }

  try {
    const raw = await request.json();
    const input = bodySchema.parse(raw);

    if (input.resetToken !== env.ADMIN_RESET_TOKEN) {
      return NextResponse.json({ error: "Invalid reset token." }, { status: 401 });
    }

    const passwordHash = await bcrypt.hash(input.password, 12);

    const admin = await prisma.adminUser.upsert({
      where: { email: input.email },
      update: { passwordHash, name: input.name },
      create: { email: input.email, passwordHash, name: input.name }
    });

    await createAuditLog({
      adminUserId: admin.id,
      action: "ADMIN_PASSWORD_RESET",
      entityType: "AdminUser",
      entityId: admin.id,
      metadata: { email: input.email, via: "api-admin-bootstrap" }
    });

    return NextResponse.json(
      { ok: true, message: "Admin user created or password reset successfully.", admin: admin.email },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to reset admin user.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
