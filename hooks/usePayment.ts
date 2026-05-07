"use client";

import { useCallback, useRef } from "react";
import {
  MAX_PAYMENT_ATTEMPTS,
  usePaymentStore,
} from "@/store/paymentStore";
import type {
  CardType,
  Currency,
  PaymentPayload,
  Transaction,
} from "@/types";
import { detectCardType, maskCardNumber } from "@/utils/card";

const CLIENT_TIMEOUT_MS = 6000;

interface SubmitArgs {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
}

interface ApiResponse {
  transactionId: string;
  status: "success" | "failed";
  reason?: string;
}

export function usePayment() {
  const store = usePaymentStore();
  const txnIdRef = useRef<string | null>(null);
  const attemptRef = useRef<number>(0);
  const lastArgsRef = useRef<SubmitArgs | null>(null);

  const runAttempt = useCallback(
    async (args: SubmitArgs, txnId: string, attemptNumber: number) => {
      const cardType: CardType = detectCardType(args.cardNumber);
      const txn: Transaction = {
        id: txnId,
        amount: args.amount,
        currency: args.currency,
        status: "processing",
        attempts: attemptNumber,
        timestamp: Date.now(),
        cardLast4: maskCardNumber(args.cardNumber),
        cardType,
        cardholderName: args.cardholderName.trim(),
      };
      store.beginAttempt(txn);

      const controller = new AbortController();
      const timer = setTimeout(
        () => controller.abort(),
        CLIENT_TIMEOUT_MS,
      );

      const payload: PaymentPayload = {
        transactionId: txnId,
        cardholderName: args.cardholderName.trim(),
        cardNumber: args.cardNumber.replace(/\s/g, ""),
        expiry: args.expiry,
        cvv: args.cvv,
        amount: args.amount,
        currency: args.currency,
      };

      try {
        const res = await fetch("/api/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!res.ok) {
          store.markFailed(txnId, "Gateway error. Please try again.");
          return;
        }

        const data = (await res.json()) as ApiResponse;
        if (data.status === "success") {
          store.markSuccess(txnId);
        } else {
          store.markFailed(
            txnId,
            data.reason ?? "Payment was declined.",
          );
        }
      } catch (err) {
        clearTimeout(timer);
        if (err instanceof DOMException && err.name === "AbortError") {
          store.markTimeout(txnId);
        } else {
          store.markFailed(
            txnId,
            "Network error. Check your connection and try again.",
          );
        }
      }
    },
    [store],
  );

  const submit = useCallback(
    async (args: SubmitArgs) => {
      if (store.status === "processing") return;
      const txnId = crypto.randomUUID();
      txnIdRef.current = txnId;
      attemptRef.current = 1;
      lastArgsRef.current = args;
      await runAttempt(args, txnId, 1);
    },
    [store.status, runAttempt],
  );

  const retry = useCallback(async () => {
    const txnId = txnIdRef.current;
    const args = lastArgsRef.current;
    if (!txnId || !args) return;
    if (attemptRef.current >= MAX_PAYMENT_ATTEMPTS) return;
    attemptRef.current += 1;
    await runAttempt(args, txnId, attemptRef.current);
  }, [runAttempt]);

  const reset = useCallback(() => {
    txnIdRef.current = null;
    attemptRef.current = 0;
    lastArgsRef.current = null;
    store.reset();
  }, [store]);

  return {
    submit,
    retry,
    reset,
    status: store.status,
    attempts: store.attempts,
    maxAttempts: MAX_PAYMENT_ATTEMPTS,
    lastReason: store.lastReason,
    canRetry: store.canRetry(),
    currentTxnId: store.currentTxnId,
  };
}
