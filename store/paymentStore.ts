"use client";

import { create } from "zustand";
import type { PaymentStatus, Transaction } from "@/types";
import { loadTransactions, saveTransactions } from "@/utils/storage";

const MAX_ATTEMPTS = 3;

interface PaymentStore {
  status: PaymentStatus;
  currentTxnId: string | null;
  attempts: number;
  lastReason: string | null;
  history: Transaction[];
  selectedTxnId: string | null;
  hydrated: boolean;

  hydrate: () => void;
  beginAttempt: (txn: Transaction) => void;
  markSuccess: (id: string) => void;
  markFailed: (id: string, reason: string) => void;
  markTimeout: (id: string) => void;
  reset: () => void;
  selectTxn: (id: string | null) => void;
  canRetry: () => boolean;
}

function upsertHistory(list: Transaction[], txn: Transaction): Transaction[] {
  const idx = list.findIndex((t) => t.id === txn.id);
  if (idx === -1) return [txn, ...list];
  const next = list.slice();
  next[idx] = { ...next[idx], ...txn };
  return next;
}

export const usePaymentStore = create<PaymentStore>((set, get) => ({
  status: "idle",
  currentTxnId: null,
  attempts: 0,
  lastReason: null,
  history: [],
  selectedTxnId: null,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    set({ history: loadTransactions(), hydrated: true });
  },

  beginAttempt: (txn) => {
    const history = upsertHistory(get().history, txn);
    saveTransactions(history);
    set({
      status: "processing",
      currentTxnId: txn.id,
      attempts: txn.attempts,
      lastReason: null,
      history,
    });
  },

  markSuccess: (id) => {
    const history = get().history.map((t) =>
      t.id === id ? { ...t, status: "success" as PaymentStatus } : t,
    );
    saveTransactions(history);
    set({ status: "success", lastReason: null, history });
  },

  markFailed: (id, reason) => {
    const history = get().history.map((t) =>
      t.id === id
        ? { ...t, status: "failed" as PaymentStatus, reason }
        : t,
    );
    saveTransactions(history);
    set({ status: "failed", lastReason: reason, history });
  },

  markTimeout: (id) => {
    const history = get().history.map((t) =>
      t.id === id
        ? { ...t, status: "timeout" as PaymentStatus, reason: "Request timed out" }
        : t,
    );
    saveTransactions(history);
    set({
      status: "timeout",
      lastReason: "Request timed out",
      history,
    });
  },

  reset: () =>
    set({
      status: "idle",
      currentTxnId: null,
      attempts: 0,
      lastReason: null,
    }),

  selectTxn: (id) => set({ selectedTxnId: id }),

  canRetry: () => {
    const { status, attempts } = get();
    return (
      (status === "failed" || status === "timeout") && attempts < MAX_ATTEMPTS
    );
  },
}));

export const MAX_PAYMENT_ATTEMPTS = MAX_ATTEMPTS;
