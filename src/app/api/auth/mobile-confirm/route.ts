import { NextResponse } from "next/server";
import { getBearerUser } from "@/lib/authGuard";
import { ensureOrganizationProvisioned } from "@/lib/orgProvisioning";
import { defaultViewFor, type Role } from "@/lib/permissions";

/**
 * Mobile-only counterpart to /auth/callback. Web confirms email via a
 * redirect through this Next.js server (a `code` query param it exchanges
 * for a cookie session). Mobile exchanges that code for a session locally
 * (PKCE, via the Supabase RN client) since there's no cookie jar to write
 * into — so it has a valid bearer token but has never hit this server to run
 * the same post-confirmation provisioning /auth/callback does. This route is
 * that missing step, reusing the same `ensureOrganizationProvisioned` call.
 */
export async function POST() {
  const bearer = await getBearerUser();
  if (!bearer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { supabase, user } = bearer;

  const provisioned = await ensureOrganizationProvisioned(supabase, user);
  if (!provisioned) {
    return NextResponse.json(
      { error: "No pending organization registration found for this account" },
      { status: 400 }
    );
  }

  const { data: profile } = await supabase
    .from("fraudshield_profiles")
    .select("org_id, role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile provisioning failed" }, { status: 500 });
  }

  const role = profile.role as Role;

  await supabase.from("fraudshield_audit_logs").insert({
    org_id: profile.org_id,
    user_id: user.id,
    event_type: "email_verified",
  });

  return NextResponse.json({ ok: true, role, defaultView: defaultViewFor(role) });
}
