import { NextResponse } from "next/server";

// TEMPORARY diagnostic route — remove after root-causing the sign-up
// "fetch failed" issue. Raw fetch to Supabase's REST API, bypassing
// supabase-js, to get the true underlying network error.
export async function POST() {
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/signup`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      },
      body: JSON.stringify({ email: `diag-${Date.now()}@gmail.com`, password: "TestPassword123" }),
    });
    const body = await res.text();
    return NextResponse.json({ ok: true, status: res.status, body, url });
  } catch (err) {
    const e = err as Error & { cause?: unknown };
    let cause = e?.cause as (Error & { code?: string; errno?: number; syscall?: string }) | undefined;
    const causeChain: unknown[] = [];
    let depth = 0;
    while (cause && depth < 5) {
      causeChain.push({
        name: cause.name,
        message: cause.message,
        code: cause.code,
        errno: cause.errno,
        syscall: cause.syscall,
      });
      cause = (cause as { cause?: typeof cause }).cause;
      depth++;
    }
    return NextResponse.json({
      ok: false,
      url,
      name: e?.name,
      message: e?.message,
      causeChain,
      stack: e?.stack,
    });
  }
}
