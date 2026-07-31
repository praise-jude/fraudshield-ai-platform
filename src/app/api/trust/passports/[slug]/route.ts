import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getPassportDetailBySlug } from "@/lib/trustPassport";

// Public, unauthenticated — anyone can look up a trust passport by its slug.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const detail = await getPassportDetailBySlug(supabase, slug);

  if (!detail) {
    return NextResponse.json({ error: "Trust passport not found" }, { status: 404 });
  }

  return NextResponse.json(detail);
}
