import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ReportQueue, { type PendingReport } from "./ReportQueue";

export const metadata: Metadata = { title: "Admin control center | FraudShield AI", robots: { index: false } };

interface Overview {
  isFounder: boolean;
  totals: { organizations: number; users: number; transactions: number; openCases: number; reportsToReview: number };
  organizations: { id: string; name: string; type: string; country: string; createdAt: string; members: number }[];
  users: { id: string; name: string; email: string; role: string; organization: string; lastSignInAt: string | null }[];
}

const PANEL = "rounded-xl border border-ink-200 bg-white p-4 md:p-5 dark:border-white/10 dark:bg-ink-900";
const CELL = "border-t border-ink-100 py-2 pr-4 dark:border-white/10";

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium" }) : "Never");

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");

  const { data: isAdmin } = await supabase.rpc("fraudshield_is_platform_admin");
  if (!isAdmin) notFound();

  const [{ data, error }, { data: reports }] = await Promise.all([
    supabase.rpc("fraudshield_admin_overview"),
    supabase
      .from("fraudshield_scam_reports")
      .select("id, report_type, target_value, description, dispute_statement, status")
      .in("status", ["pending", "disputed"])
      .order("created_at", { ascending: true })
      .limit(50),
  ]);
  const overview = data as Overview | null;

  return (
    <main className="min-h-screen bg-ink-100 px-4 py-6 text-ink-800 dark:bg-night dark:text-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold">Admin control center</h1>
          <Link href="/dashboard" className="text-sm font-semibold text-brand hover:underline">
            Back to dashboard
          </Link>
        </div>

        {error || !overview ? (
          <p className={PANEL}>
            The figures couldn&apos;t load. Run the admin control center database script in Supabase, then refresh.
          </p>
        ) : (
          <>
            {overview.isFounder && (
              <p className={`${PANEL} text-sm`}>
                <strong>{user.email}</strong> is the founder account, with lifetime access and no subscription.
              </p>
            )}

            <dl className={`${PANEL} grid grid-cols-2 gap-4 sm:grid-cols-5`}>
              {[
                ["Organizations", overview.totals.organizations],
                ["Users", overview.totals.users],
                ["Transactions (simulated)", overview.totals.transactions],
                ["Open cases", overview.totals.openCases],
                ["Reports to review", overview.totals.reportsToReview],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-ink-500">{label}</dt>
                  <dd className="text-2xl font-bold tabular-nums">{Number(value).toLocaleString("en-US")}</dd>
                </div>
              ))}
            </dl>

            <section className={PANEL}>
              <h2 className="mb-3 text-[15px] font-bold">Scam reports to review</h2>
              <ReportQueue reports={(reports ?? []) as PendingReport[]} />
            </section>

            <section className={`${PANEL} overflow-x-auto`}>
              <h2 className="mb-2 text-[15px] font-bold">Organizations</h2>
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs text-ink-500">
                  <tr>
                    <th className="py-2">Name</th>
                    <th>Type</th>
                    <th>Country</th>
                    <th>Members</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.organizations.map((o) => (
                    <tr key={o.id}>
                      <td className={`${CELL} font-semibold`}>{o.name}</td>
                      <td className={CELL}>{o.type.replace(/_/g, " ")}</td>
                      <td className={CELL}>{o.country}</td>
                      <td className={CELL}>{o.members}</td>
                      <td className={CELL}>{day(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className={`${PANEL} overflow-x-auto`}>
              <h2 className="mb-2 text-[15px] font-bold">Users</h2>
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-xs text-ink-500">
                  <tr>
                    <th className="py-2">Name</th>
                    <th>Email</th>
                    <th>Organization</th>
                    <th>Role</th>
                    <th>Last sign-in</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.users.map((u) => (
                    <tr key={u.id}>
                      <td className={`${CELL} font-semibold`}>{u.name}</td>
                      <td className={CELL}>{u.email}</td>
                      <td className={CELL}>{u.organization}</td>
                      <td className={CELL}>{u.role.replace(/_/g, " ")}</td>
                      <td className={CELL}>{day(u.lastSignInAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
