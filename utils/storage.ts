import type { Transaction } from "@/types";

const KEY = "pg.transactions.v1";

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isTransaction);
  } catch {
    return [];
  }
}

export function saveTransactions(list: Transaction[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Silently ignore quota / privacy mode errors
  }
}

function isTransaction(value: unknown): value is Transaction {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.amount === "number" &&
    (v.currency === "INR" || v.currency === "USD") &&
    typeof v.status === "string" &&
    typeof v.attempts === "number" &&
    typeof v.timestamp === "number" &&
    typeof v.cardLast4 === "string" &&
    typeof v.cardholderName === "string"
  );
}
