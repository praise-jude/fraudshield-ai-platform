import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authGuard";
import { createClient } from "@/lib/supabase/server";
import { hasPermission } from "@/lib/permissions";

function generateSlug(): string {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

export async function POST(request: Request) {
  const authed = await getAuthedUser();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasPermission(authed.role, "use:trust_network")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const subjectType = body?.subjectType === "business" ? "business" : body?.subjectType === "individual" ? "individual" : null;
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";

  if (!subjectType || !displayName) {
    return NextResponse.json({ error: "subjectType and displayName are required" }, { status: 400 });
  }

  // A business passport represents the org publicly — restrict to owner/administrator.
  if (subjectType === "business" && authed.role !== "owner" && authed.role !== "administrator") {
    return NextResponse.json({ error: "Only an owner or administrator can claim a business passport" }, { status: 403 });
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("fraudshield_trust_passports")
    .select("id, public_slug")
    .eq("owner_user_id", authed.user.id)
    .maybeSingle();
  if (existing) {
    return NextResponse.json({ error: "You already have a trust passport", publicSlug: existing.public_slug }, { status: 409 });
  }

  let orgIdToLink: string | null = null;
  if (subjectType === "business") {
    orgIdToLink = authed.orgId;
  }

  let slug = generateSlug();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: inserted, error } = await supabase
      .from("fraudshield_trust_passports")
      .insert({
        owner_user_id: authed.user.id,
        org_id: orgIdToLink,
        subject_type: subjectType,
        display_name: displayName,
        public_slug: slug,
      })
      .select("id, public_slug")
      .single();

    if (!error && inserted) {
      await supabase.from("fraudshield_trust_events").insert({
        passport_id: inserted.id,
        event_type: "passport_created",
      });
      return NextResponse.json({ publicSlug: inserted.public_slug });
    }

    // Unique-constraint collision on public_slug — regenerate and retry.
    slug = generateSlug();
  }

  return NextResponse.json({ error: "Could not create passport, try again" }, { status: 500 });
}
