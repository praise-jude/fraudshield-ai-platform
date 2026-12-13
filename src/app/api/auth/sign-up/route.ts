import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signUpSchema } from "@/lib/validation/auth";
import { ensureOrganizationProvisioned } from "@/lib/orgProvisioning";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  const supabase = await createClient();
  const origin = request.headers.get("origin") ?? new URL(request.url).origin;

  // Mobile has no meaningful browser `origin` to redirect back into, so it
  // sends its own deep-link scheme instead. Only that exact known scheme is
  // accepted here — anything else falls back to the web origin — to avoid
  // turning this into an open redirect.
  const requestedRedirect = typeof body === "object" && body && "redirectTo" in body ? (body as { redirectTo?: unknown }).redirectTo : undefined;
  const emailRedirectTo =
    typeof requestedRedirect === "string" && requestedRedirect.startsWith("fraudshieldmobileapp://")
      ? requestedRedirect
      : `${origin}/auth/callback`;

  const { data: signUpData, error } = await supabase.auth.signUp({
    email: data.workEmail,
    password: data.password,
    options: {
      emailRedirectTo,
      data: {
        pending_org_registration: {
          orgName: data.orgName,
          orgType: data.orgType,
          businessRegistrationNumber: data.businessRegistrationNumber ?? null,
          country: data.country,
          state: data.state ?? null,
          address: data.address ?? null,
          officialEmail: data.officialEmail,
          phone: data.phone ?? null,
          website: data.website || null,
          fullName: data.fullName,
          jobTitle: data.jobTitle,
        },
      },
    },
  });

  if (error) {
    console.error("Sign-up failed", { status: error.status, code: error.code, message: error.message });
    // A 5xx from the auth service is usually the confirmation email failing to
    // send; its message is missing or means nothing to the person registering.
    if (!error.status || error.status >= 500) {
      return NextResponse.json(
        {
          error: `We couldn't finish your registration (error ${error.status ?? "unknown"}). Wait a few minutes and try again. If you registered before, sign in or reset your password.`,
        },
        { status: 502 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  // If email confirmation is disabled for this project, signUp returns an
  // active session immediately — provision the org right away in that case.
  // Otherwise this happens in /auth/callback once the user confirms.
  if (signUpData.session && signUpData.user) {
    await ensureOrganizationProvisioned(supabase, signUpData.user);
  }

  return NextResponse.json({
    ok: true,
    needsEmailConfirmation: !signUpData.session,
    // Only present when email confirmation is disabled for this project; lets
    // mobile hydrate a session immediately instead of waiting on a deep link.
    session: signUpData.session,
  });
}
