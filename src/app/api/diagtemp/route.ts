import { NextResponse } from "next/server";

// TEMPORARY diagnostic route. Reports only which known project ref an env
// var resolves to (boolean match), never the raw URL or any key material.
function classify(value: string | undefined) {
  if (!value) return "unset";
  if (value.includes("czonkbydeqebgwwzlrkd")) return "OLD_DELETED_PROJECT";
  if (value.includes("xumulwwkulcotwmiltqc")) return "NEW_PROJECT";
  return "unknown";
}

export async function GET() {
  return NextResponse.json({
    SUPABASE_URL: classify(process.env.SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_URL: classify(process.env.NEXT_PUBLIC_SUPABASE_URL),
    VERCEL_GIT_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA,
    VERCEL_ENV: process.env.VERCEL_ENV,
  });
}
