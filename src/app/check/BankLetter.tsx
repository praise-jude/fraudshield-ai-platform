"use client";

import { useState } from "react";

const FIELDS = [
  { key: "name", label: "Your name" },
  { key: "account", label: "Your account number" },
  { key: "amount", label: "Amount you sent" },
  { key: "date", label: "Date and time you sent it" },
  { key: "recipient", label: "Who received it (name, bank, account number)" },
  { key: "story", label: "What happened, in your own words" },
] as const;

type Key = (typeof FIELDS)[number]["key"];

export default function BankLetter() {
  const [values, setValues] = useState<Record<Key, string>>({
    name: "", account: "", amount: "", date: "", recipient: "", story: "",
  });
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const v = (key: Key) => values[key].trim() || "________";

  const letter = `Subject: Urgent: fraud report and request to recall a payment

Dear Sir or Madam,

I believe I have been scammed. Please act on this urgently.

My name: ${v("name")}
My account number: ${v("account")}
Amount sent: ${v("amount")}
Date and time: ${v("date")}
Recipient: ${v("recipient")}

What happened: ${v("story")}

Please:
1. Try to recall or reverse this payment.
2. Ask the receiving bank to freeze the money.
3. Secure my account against further transactions.
4. Send me a reference number for this report.

Thank you,
${v("name")}`;

  return (
    <details className="mt-6 rounded-xl border border-ink-200 bg-white p-4 dark:border-white/10 dark:bg-ink-900">
      <summary className="cursor-pointer text-[15px] font-bold">Write the message to your bank</summary>
      <p className="mt-2 text-[13px] text-ink-600 dark:text-ink-300">
        Call the bank first. Then fill this in, copy it and send it to them. What you type stays on your device.
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {FIELDS.map((f) => (
          <label key={f.key} className="flex flex-col gap-1 text-[13px] font-medium">
            {f.label}
            <input
              value={values[f.key]}
              onChange={(e) => {
                setValues({ ...values, [f.key]: e.target.value });
                setCopied(null);
              }}
              className="rounded-lg border border-ink-300 bg-transparent px-3 py-2 text-[14px] font-normal outline-none focus:border-brand dark:border-white/15"
            />
          </label>
        ))}
      </div>
      <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-ink-100 p-3 font-sans text-[13px] leading-relaxed dark:bg-night">{letter}</pre>
      <button
        type="button"
        onClick={() => navigator.clipboard.writeText(letter).then(() => setCopied("yes"), () => setCopied("no"))}
        className="mt-3 cursor-pointer rounded-xl bg-brand px-5 py-2.5 text-[14px] font-bold text-navy-950 hover:bg-brand-light"
      >
        Copy message
      </button>
      <span role="status" className="ml-3 text-[13px]">
        {copied === "yes" ? "Copied" : copied === "no" ? "Could not copy. Select the text above instead." : ""}
      </span>
    </details>
  );
}
