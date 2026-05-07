import type { CardType } from "@/types";

export function detectCardType(rawCardNumber: string): CardType {
  const digits = rawCardNumber.replace(/\D/g, "");
  if (/^4/.test(digits)) return "visa";
  if (/^3[47]/.test(digits)) return "amex";
  if (
    /^5[1-5]/.test(digits) ||
    /^2(2[2-9][1-9]|2[3-9]\d|[3-6]\d\d|7[01]\d|720)/.test(digits)
  ) {
    return "mastercard";
  }
  return "unknown";
}

export function expectedCardLength(type: CardType): number {
  return type === "amex" ? 15 : 16;
}

export function expectedCvvLength(type: CardType): number {
  return type === "amex" ? 4 : 3;
}

export function formatCardNumber(input: string): string {
  const digits = input.replace(/\D/g, "");
  const type = detectCardType(digits);
  const max = expectedCardLength(type);
  const trimmed = digits.slice(0, max);

  if (type === "amex") {
    // Amex grouping: 4-6-5
    const parts = [
      trimmed.slice(0, 4),
      trimmed.slice(4, 10),
      trimmed.slice(10, 15),
    ].filter(Boolean);
    return parts.join(" ");
  }

  return trimmed.replace(/(.{4})/g, "$1 ").trim();
}

export function formatExpiry(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function luhnCheck(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, "");
  if (digits.length < 13) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, "");
  return digits.slice(-4);
}
