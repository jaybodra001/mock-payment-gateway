"use client";

import { useEffect, useRef } from "react";
import type { PaymentStatus } from "@/types";

interface StatusScreenProps {
  status: Exclude<PaymentStatus, "idle">;
  attempts: number;
  maxAttempts: number;
  reason?: string;
  canRetry: boolean;
  onRetry: () => void;
  onDone: () => void;
}

const TITLES: Record<Exclude<PaymentStatus, "idle">, string> = {
  processing: "Processing payment…",
  success: "Payment successful",
  failed: "Payment failed",
  timeout: "Request timed out",
};

const DESCRIPTIONS: Record<Exclude<PaymentStatus, "idle">, string> = {
  processing:
    "Please don’t close this window. We’re contacting your bank.",
  success: "Your payment was approved.",
  failed: "We couldn’t complete this payment.",
  timeout: "The gateway didn’t respond in time.",
};

export function StatusScreen({
  status,
  attempts,
  maxAttempts,
  reason,
  canRetry,
  onRetry,
  onDone,
}: StatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the result heading on every status change so the user is
  // always anchored to the new screen (also helps screen readers).
  useEffect(() => {
    headingRef.current?.focus();
  }, [status]);

  const isFinalFailure =
    (status === "failed" || status === "timeout") && !canRetry;

  return (
    <div
      className={`status status--${status}`}
      role="status"
      aria-live="polite"
    >
      <h2
        className="status__title"
        ref={headingRef}
        tabIndex={-1}
      >
        {TITLES[status]}
      </h2>
      <p className="status__desc">{DESCRIPTIONS[status]}</p>

      {status === "processing" ? (
        <div className="spinner" aria-hidden="true" />
      ) : null}

      {(status === "failed" || status === "timeout") && reason ? (
        <p className="status__reason">{reason}</p>
      ) : null}

      {status !== "processing" && status !== "success" ? (
        <p className="status__attempts">
          Attempt {attempts} of {maxAttempts}
        </p>
      ) : null}

      <div className="status__actions">
        {canRetry ? (
          <button
            type="button"
            className="btn btn--primary"
            onClick={onRetry}
          >
            Retry payment
          </button>
        ) : null}

        {status === "success" || isFinalFailure ? (
          <button type="button" className="btn btn--ghost" onClick={onDone}>
            {status === "success" ? "Make another payment" : "Start over"}
          </button>
        ) : null}
      </div>

      {isFinalFailure ? (
        <p className="status__final" role="alert">
          Maximum retry attempts reached. Please use a different card or
          try again later.
        </p>
      ) : null}
    </div>
  );
}
