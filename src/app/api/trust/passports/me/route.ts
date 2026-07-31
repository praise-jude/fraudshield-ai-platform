import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";

// Authenticated — does the caller already have a trust passport, and if so
// what's its slug? Used by the dashboard to decide claim-vs-manage state.
export async function GET() {
  const authed = await getAuthedUser();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = await createClient();
  const { data } = await supabase
    .from("fraudshield_trust_passports")
    .select("public_slug")
    .eq("owner_user_id", authed.user.id)
    .maybeSingle();

  return NextResponse.json({ publicSlug: data?.public_slug ?? null });
}
