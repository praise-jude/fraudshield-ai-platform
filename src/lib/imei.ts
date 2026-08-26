/**
 * IMEI format validation via the standard Luhn checksum — the same
 * algorithm carriers/device manufacturers use to reject malformed IMEIs.
 * Purely a format check: it confirms the number is *structurally valid*,
 * not that any particular device exists or who owns it.
 */
export function isValidImei(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  if (digits.length !== 15) return false;

  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let digit = Number(digits[i]);
    // Luhn: double every second digit from the right (positions 14,12,... from the left here).
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}
