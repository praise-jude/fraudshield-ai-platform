import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/server";

// Public — generates a QR code (PNG) linking to the public passport page.
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: passport } = await supabase
    .from("fraudshield_trust_passports")
    .select("public_slug")
    .eq("public_slug", slug)
    .maybeSingle();

  if (!passport) return NextResponse.json({ error: "Trust passport not found" }, { status: 404 });

  const origin = request.headers.get("origin") ?? new URL(request.url).origin;
  const targetUrl = `${origin}/trust/${slug}`;
  const png = await QRCode.toBuffer(targetUrl, { type: "png", width: 320, margin: 1 });

  return new NextResponse(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
