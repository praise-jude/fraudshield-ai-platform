import type { Metadata } from "next";
import Link from "next/link";
import BankLetter from "./BankLetter";
import MessageChecker from "./MessageChecker";

export const metadata: Metadata = {
  alternates: { canonical: "/check" },
  title: "Check a message before you pay | FraudShield AI",
  description: "Paste a suspicious SMS, WhatsApp or email message and see its warning signs. Free, no account needed.",
};

export default function CheckPage() {
  return (
    <div className="min-h-screen bg-ink-100 px-4 py-6 text-ink-800 dark:bg-night dark:text-white">
      <div className="mx-auto max-w-xl">
        <Link href="/" className="flex w-fit items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static brand mark */}
          <img src="/logo.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-[16px] font-extrabold">
            FraudShield <span className="text-brand">AI</span>
          </span>
        </Link>

        <h1 className="mt-8 text-[28px] font-extrabold leading-tight sm:text-4xl">Check a message before you pay</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-600 dark:text-ink-300">
          Paste an SMS, WhatsApp or email message. Your message is checked on your own device and is not sent to us.
        </p>

        <MessageChecker />

        <section className="mt-10 border-t border-ink-200 pt-6 dark:border-white/10">
          <h2 className="text-lg font-bold">Already sent money or shared a code?</h2>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-[14px] leading-relaxed text-ink-700 dark:text-ink-200">
            <li>Call your bank now, using the number on your card or in the bank&apos;s app. Ask them to block the card or account and to try to recall the payment.</li>
            <li>Change the password on any account whose password or code you shared.</li>
            <li>Keep the messages, numbers, account details and receipts. Do not delete the chat.</li>
            <li>Report it to the police or your country&apos;s cybercrime unit, and take those records with you.</li>
            <li>Ignore anyone who offers to recover your money for a fee. That is usually a second scam.</li>
          </ol>
          <BankLetter />
        </section>
      </div>
    </div>
  );
}
