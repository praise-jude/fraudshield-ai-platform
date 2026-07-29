import "server-only";
import type { IdentityVerificationResult } from "./types";

const NIN_VERIFY_URL = "https://ninbvnportal.com.ng/api/nin-verification";

interface VendorResponse {
  status?: string;
  reportID?: string;
  message?: string;
  data?: {
    firstname?: string;
    middlename?: string;
    lastname?: string;
    phone?: string;
    email?: string;
    nin?: string;
    bvn?: string;
    dob?: string;
    gender?: string;
    state_of_origin?: string;
    state_of_residence?: string;
    nationality?: string;
    photo?: string;
  };
}

/**
 * Calls the vendor's NIN lookup and normalizes its response. Never persisted
 * by callers — see src/app/api/identities/verify/route.ts, which returns
 * this directly to the requester instead of writing it anywhere.
 */
export async function verifyNin(nin: string): Promise<IdentityVerificationResult> {
  const apiKey = process.env.IDENTITY_VERIFY_API_KEY;
  if (!apiKey) {
    throw new Error("IDENTITY_VERIFY_API_KEY is not configured");
  }

  const res = await fetch(NIN_VERIFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({ nin, consent: true }),
    signal: AbortSignal.timeout(15000),
  });

  const body = (await res.json().catch(() => null)) as VendorResponse | null;

  if (!res.ok || !body || body.status !== "success" || !body.data) {
    throw new Error(body?.message ?? `NIN verification failed (${res.status})`);
  }

  const data = body.data;
  return {
    firstName: data.firstname ?? null,
    middleName: data.middlename ?? null,
    lastName: data.lastname ?? null,
    phone: data.phone ?? null,
    email: data.email ?? null,
    dob: data.dob ?? null,
    gender: data.gender ?? null,
    stateOfOrigin: data.state_of_origin ?? null,
    stateOfResidence: data.state_of_residence ?? null,
    nationality: data.nationality ?? null,
    photo: data.photo ?? null,
    reportId: body.reportID ?? null,
    status: body.status,
  };
}
