import { NextResponse } from "next/server";
import { requireRole, isAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";
import { verifyNin } from "@/lib/identityVerification";
import { logAuditEvent } from "@/lib/audit";

export async function POST(request: Request) {
  const authed = await requireRole("verify:identity");
  if (!isAuthedUser(authed)) return authed;
  const { orgId, user } = authed;

  const body = await request.json().catch(() => null);
  const nin = typeof body?.nin === "string" ? body.nin.trim() : "";
  const consent = body?.consent === true;

  if (!nin) {
    return NextResponse.json({ error: "nin is required" }, { status: 400 });
  }
  if (!consent) {
    return NextResponse.json({ error: "Consent is required to run identity verification" }, { status: 400 });
  }

  const supabase = await createClient();

  try {
    const result = await verifyNin(nin);
    await logAuditEvent(supabase, {
      orgId,
      userId: user.id,
      eventType: "identity_verification",
      request,
      metadata: { idType: "nin", last4: nin.slice(-4), success: true },
    });
    return NextResponse.json({ result });
  } catch (err) {
    await logAuditEvent(supabase, {
      orgId,
      userId: user.id,
      eventType: "identity_verification",
      request,
      metadata: { idType: "nin", last4: nin.slice(-4), success: false },
    });
    const message = err instanceof Error ? err.message : "Identity verification failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
