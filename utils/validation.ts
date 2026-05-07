import type { Currency } from "@/types";
import {
  detectCardType,
  expectedCardLength,
  expectedCvvLength,
  luhnCheck,
} from "./card";

export interface FieldErrors {
  cardholderName?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  amount?: string;
  currency?: string;
}

export function validateCardholderName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Cardholder name is required";
  if (trimmed.length < 2) return "Name must be at least 2 characters";
  if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(trimmed)) {
    return "Name can only contain letters, spaces, . ' -";
  }
  return undefined;
}

export function validateCardNumber(value: string): string | undefined {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "Card number is required";
  const type = detectCardType(digits);
  const expected = expectedCardLength(type);
  if (digits.length < expected) return `Card number must be ${expected} digits`;
  if (!luhnCheck(digits)) return "Card number is invalid";
  return undefined;
}

export function validateExpiry(value: string): string | undefined {
  if (!value) return "Expiry is required";
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return "Use MM/YY format";
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return "Invalid month";

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return "Card has expired";
  }
  // Reasonable future cap to catch typos like 99/99
  if (year > currentYear + 20) return "Expiry too far in the future";
  return undefined;
}

export function validateCvv(
  value: string,
  cardNumber: string,
): string | undefined {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "CVV is required";
  const type = detectCardType(cardNumber);
  const expected = expectedCvvLength(type);
  if (digits.length !== expected) {
    return `CVV must be ${expected} digits`;
  }
  return undefined;
}

export function validateAmount(value: string): string | undefined {
  if (!value.trim()) return "Amount is required";
  const num = Number(value);
  if (Number.isNaN(num)) return "Amount must be a number";
  if (num <= 0) return "Amount must be greater than 0";
  if (num > 1_000_000) return "Amount exceeds maximum allowed";
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) {
    return "Use up to 2 decimal places";
  }
  return undefined;
}

export function validateCurrency(value: string): string | undefined {
  if (value !== "INR" && value !== "USD") return "Select a valid currency";
  return undefined;
}

export interface FormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export function validateAll(values: FormValues): FieldErrors {
  return {
    cardholderName: validateCardholderName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry),
    cvv: validateCvv(values.cvv, values.cardNumber),
    amount: validateAmount(values.amount),
    currency: validateCurrency(values.currency),
  };
}

export function isFormValid(errors: FieldErrors): boolean {
  return Object.values(errors).every((e) => !e);
}
