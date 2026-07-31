import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";

// Opt-in only — called from the Identities panel right after a successful
// NIN check. Writes a boolean + timestamp only; the verified name/DOB/photo
// itself is never persisted here (or anywhere — see identityVerification.ts).
export async function POST(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const authed = await getAuthedUser();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;
  const supabase = await createClient();

  const { data: passport } = await supabase
    .from("fraudshield_trust_passports")
    .select("id, owner_user_id")
    .eq("public_slug", slug)
    .maybeSingle();

  if (!passport) return NextResponse.json({ error: "Trust passport not found" }, { status: 404 });

  const { data: linked, error } = await supabase.rpc("fraudshield_link_identity_verification", {
    p_passport_id: passport.id,
  });

  if (error || !linked) {
    return NextResponse.json({ error: "You can only verify your own passport" }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
