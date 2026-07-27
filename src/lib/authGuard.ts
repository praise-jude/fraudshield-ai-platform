import "server-only";
import { headers } from "next/headers";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { hasPermission, unauthorized, forbidden, type AuthedUser, type Permission } from "@/lib/permissions";
import { NextResponse } from "next/server";

/**
 * Mobile clients (no browser cookies) authenticate with a bare
 * `Authorization: Bearer <supabase access token>` header instead. This is
 * checked first and, if present, validated directly against Supabase's auth
 * server with no cookie involvement at all. Absent a bearer token, this
 * falls straight back to the existing cookie-based web session — the web
 * app's behavior is unchanged either way.
 */
export async function getBearerUser() {
  const authHeader = (await headers()).get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return null;

  // The Authorization header set here applies to every request this client
  // instance makes — including the table queries below — so PostgREST/RLS
  // correctly evaluates auth.uid() as this token's user, not anonymous.
  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;

  return { supabase, user: data.user };
}

export async function getAuthedUser(): Promise<AuthedUser | null> {
  const bearer = await getBearerUser();
  const supabase = bearer ? bearer.supabase : await createServerClient();
  const user = bearer
    ? bearer.user
    : (await supabase.auth.getUser()).data.user;
  if (!user) return null;

  const { data: profile } = await supabase
    .from("fraudshield_profiles")
    .select("org_id, role")
    .eq("id", user.id)
    .single();
  if (!profile) return null;

  return { user, role: profile.role, orgId: profile.org_id };
}

/** For Route Handlers: returns the authed user, or a 401/403 NextResponse to return immediately. */
export async function requireRole(
  allowed: Permission | Permission[]
): Promise<AuthedUser | NextResponse> {
  const authed = await getAuthedUser();
  if (!authed) return unauthorized();

  const perms = Array.isArray(allowed) ? allowed : [allowed];
  if (!perms.some((p) => hasPermission(authed.role, p))) return forbidden();

  return authed;
}

export function isAuthedUser(value: AuthedUser | NextResponse): value is AuthedUser {
  return !(value instanceof NextResponse);
}
