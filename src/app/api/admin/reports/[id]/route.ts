import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Platform admins publish or reject a community scam report. Row-level security enforces this too. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("fraudshield_is_platform_admin");
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { status?: unknown } | null;
  const status = body?.status;
  if (status !== "published" && status !== "rejected") {
    return NextResponse.json({ error: "Status must be published or rejected" }, { status: 400 });
  }

  const { id } = await params;
  const { data, error } = await supabase
    .from("fraudshield_scam_reports")
    .update({ status })
    .eq("id", id)
    .select("id");

  if (error || !data?.length) {
    return NextResponse.json({ error: "Could not update the report" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
