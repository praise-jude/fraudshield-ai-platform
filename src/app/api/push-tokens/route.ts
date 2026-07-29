import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authGuard";
import { unauthorized } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const authed = await getAuthedUser();
  if (!authed) return unauthorized();
  const { orgId, user } = authed;

  const body = await request.json().catch(() => null);
  const expoPushToken = typeof body?.expoPushToken === "string" ? body.expoPushToken.trim() : "";
  const platform = typeof body?.platform === "string" ? body.platform : null;

  if (!expoPushToken) {
    return NextResponse.json({ error: "expoPushToken is required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("fraudshield_push_tokens")
    .upsert(
      { user_id: user.id, org_id: orgId, expo_push_token: expoPushToken, platform, updated_at: new Date().toISOString() },
      { onConflict: "user_id,expo_push_token" }
    );

  if (error) {
    return NextResponse.json({ error: "Failed to register push token" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const authed = await getAuthedUser();
  if (!authed) return unauthorized();

  const body = await request.json().catch(() => null);
  const expoPushToken = typeof body?.expoPushToken === "string" ? body.expoPushToken.trim() : "";
  if (!expoPushToken) {
    return NextResponse.json({ error: "expoPushToken is required" }, { status: 400 });
  }

  const supabase = await createClient();
  await supabase
    .from("fraudshield_push_tokens")
    .delete()
    .eq("user_id", authed.user.id)
    .eq("expo_push_token", expoPushToken);

  return NextResponse.json({ ok: true });
}
