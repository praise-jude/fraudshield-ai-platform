import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// TEMPORARY diagnostic route — remove after root-causing the sign-up
// "fetch failed" issue. Returns full error detail instead of just .message.
export async function POST() {
  const supabase = await createClient();
  try {
    const { data, error } = await supabase.auth.signUp({
      email: `diag-${Date.now()}@gmail.com`,
      password: "TestPassword123",
      options: { data: { pending_org_registration: { orgName: "diag" } } },
    });
    if (error) {
      return NextResponse.json({
        supabaseError: true,
        name: error.name,
        message: error.message,
        status: error.status,
        cause: error.cause ? String(error.cause) : null,
        causeJson: (() => {
          try {
            return JSON.parse(JSON.stringify(error.cause));
          } catch {
            return null;
          }
        })(),
        stack: error.stack,
      });
    }
    return NextResponse.json({ ok: true, hasUser: !!data.user });
  } catch (err) {
    const e = err as Error & { cause?: unknown };
    return NextResponse.json({
      thrown: true,
      name: e?.name,
      message: e?.message,
      cause: e?.cause ? String(e.cause) : null,
      causeJson: (() => {
        try {
          return JSON.parse(JSON.stringify(e?.cause));
        } catch {
          return null;
        }
      })(),
      stack: e?.stack,
    });
  }
}
