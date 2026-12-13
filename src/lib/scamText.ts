import type { RiskFactor } from "./types";
import { riskBucket } from "./mock";

interface ScamCategory {
  code: string;
  label: string;
  weight: number;
  patterns: RegExp[];
}

const SHORTENER_DOMAINS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly"];

const CATEGORIES: ScamCategory[] = [
  {
    code: "urgency",
    label: "Urgency or pressure language",
    weight: 18,
    patterns: [/\bact now\b/i, /\bimmediately\b/i, /\bwithin\s+(24|12|1)\s*hours?\b/i, /\baccount will be suspended\b/i, /\burgent(ly)?\b/i, /\bexpires? (today|soon)\b/i],
  },
  {
    code: "credential_harvest",
    label: "Mentions a one-time code, PIN, password or ID number",
    weight: 40,
    patterns: [/\botp\b/i, /\bone[\s-]?time password\b/i, /\bcvv\b/i, /\bpin\s*(code|number)?\b/i, /\bverification code\b/i, /\bconfirm your password\b/i, /\bbvn\b/i, /\b(send|share|provide|confirm|update|verify|link)\b[^.!?]{0,30}\bnin\b/i, /\batm card (number|details)\b/i],
  },
  {
    code: "lottery",
    label: "Prize or lottery scam pattern",
    weight: 35,
    patterns: [/\byou (have|'ve) won\b/i, /\bcongratulations\b.*\b(selected|winner)\b/i, /\bclaim your prize\b/i, /\blottery\b/i],
  },
  {
    code: "investment",
    label: "Unrealistic investment promise",
    weight: 32,
    patterns: [/\bguaranteed returns?\b/i, /\bdouble your money\b/i, /\brisk[\s-]?free investment\b/i, /\bforex signal\b/i, /\b\d{2,4}%\s*(profit|return)s?\b/i],
  },
  {
    code: "payment_request",
    label: "Unusual payment method requested",
    weight: 30,
    patterns: [/\bgift card\b/i, /\bwestern union\b/i, /\bwire transfer\b/i, /\bsend (bitcoin|crypto|btc)\b/i, /\bmoneygram\b/i],
  },
  {
    code: "authority_impersonation",
    label: "Impersonates a bank, government, or law-enforcement authority",
    weight: 22,
    patterns: [/\b(irs|hmrc)\b/i, /\barrest warrant\b/i, /\bcourt (order|summons)\b/i, /\byour (bank|account) (has been|is) suspended\b/i, /\btax (refund|owed)\b/i],
  },
  {
    code: "romance_emergency",
    label: "Romance or emergency-money appeal",
    weight: 25,
    patterns: [/\bstranded\b/i, /\bhospital bill\b/i, /\bsend money to help\b/i, /\bmy love\b.*\bmoney\b/i],
  },
  {
    code: "suspicious_link",
    label: "Contains a link",
    weight: 15,
    patterns: [/https?:\/\/\S+/i, /\bwww\.\S+/i],
  },
  {
    code: "phishing_phrase",
    label: "Generic phishing phrasing",
    weight: 20,
    patterns: [/\bclick here to verify\b/i, /\bconfirm your identity\b/i, /\bupdate your (billing|payment) (info|details)\b/i, /\bunusual (sign-?in|login) activity\b/i],
  },
  {
    code: "loan_scam",
    label: "Advance-fee loan scam pattern",
    weight: 28,
    patterns: [/\bloan approved\b/i, /\bno collateral\b/i, /\bprocessing fee\b.*\bloan\b/i, /\binstant loan\b/i, /\bloan disbursed\b/i],
  },
  {
    code: "marketplace_scam",
    label: "Marketplace / fake buyer or seller pattern",
    weight: 24,
    patterns: [/\bship (before|first) payment\b/i, /\boverpay(ment)?\b.*\brefund\b/i, /\bpay (via|with) (gift card|crypto) for (this|the) item\b/i, /\bmeet at an unusual location\b/i],
  },
  {
    code: "job_scam",
    label: "Job / recruitment scam pattern",
    weight: 26,
    patterns: [/\bwork from home\b.*\b(earn|make)\b/i, /\bno experience (needed|required)\b.*\b(daily|weekly) pay\b/i, /\bregistration fee\b.*\bjob\b/i, /\bhiring immediately\b.*\btelegram\b/i],
  },
  {
    code: "crypto_urgency",
    label: "Crypto pump/urgency pattern",
    weight: 30,
    patterns: [/\bpump\b.*\bcoin\b/i, /\blimited (time )?presale\b/i, /\bmultiply your (crypto|btc|eth)\b/i, /\bsend crypto to double\b/i],
  },
  {
    code: "fake_qr_code",
    label: "Mentions scanning a QR code to claim/pay",
    weight: 22,
    patterns: [/\bscan (the |this )?qr code\b/i, /\bqr code\b.*\b(claim|verify|refund)\b/i],
  },
  {
    code: "business_email_compromise",
    label: "Business email compromise (BEC) pattern",
    weight: 34,
    patterns: [/\bupdate(d)? bank details\b/i, /\bnew payment instructions\b/i, /\burgent wire\b.*\bceo\b/i, /\bchange of (account|banking) details\b/i],
  },
];

function containsShortenedLink(text: string): boolean {
  return SHORTENER_DOMAINS.some((domain) => text.toLowerCase().includes(domain));
}

export interface ScamAnalysis {
  score: number;
  bucket: ReturnType<typeof riskBucket>;
  factors: RiskFactor[];
}

/**
 * Heuristic keyword/pattern scoring over pasted message text (SMS/WhatsApp/
 * email body). Not a trained model — a transparent, explainable pattern
 * matcher in the same spirit as scoreTransaction() in mock.ts.
 */
export function analyzeScamText(text: string): ScamAnalysis {
  const factors: RiskFactor[] = [];

  for (const category of CATEGORIES) {
    const match = category.patterns.find((pattern) => pattern.test(text));
    if (match) {
      factors.push({ code: category.code, label: category.label, weight: category.weight });
    }
  }

  if (containsShortenedLink(text)) {
    factors.push({ code: "shortened_link", label: "Contains a shortened/masked link", weight: 15 });
  }

  const score = Math.max(0, Math.min(99, factors.reduce((sum, f) => sum + f.weight, 0)));

  return { score, bucket: riskBucket(score), factors };
}
