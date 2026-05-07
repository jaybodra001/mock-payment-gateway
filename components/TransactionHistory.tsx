"use client";

import { useEffect } from "react";
import { usePaymentStore } from "@/store/paymentStore";
import { formatCurrency, formatTimestamp } from "@/utils/format";
import { TransactionDetail } from "./TransactionDetail";

const STATUS_LABELS: Record<string, string> = {
  idle: "Pending",
  processing: "Processing",
  success: "Success",
  failed: "Failed",
  timeout: "Timed out",
};

export function TransactionHistory() {
  const hydrate = usePaymentStore((s) => s.hydrate);
  const hydrated = usePaymentStore((s) => s.hydrated);
  const history = usePaymentStore((s) => s.history);
  const selectedId = usePaymentStore((s) => s.selectedTxnId);
  const selectTxn = usePaymentStore((s) => s.selectTxn);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!hydrated) {
    return (
      <section className="history" aria-label="Transaction history">
        <h2 className="history__title">Transaction history</h2>
        <p className="history__empty">Loading…</p>
      </section>
    );
  }

  const selected = history.find((t) => t.id === selectedId) ?? null;

  return (
    <section className="history" aria-label="Transaction history">
      <h2 className="history__title">Transaction history</h2>

      {history.length === 0 ? (
        <p className="history__empty">No transactions yet.</p>
      ) : (
        <ul className="history__list">
          {history.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                className={`history__item history__item--${t.status} ${
                  selectedId === t.id ? "history__item--active" : ""
                }`}
                onClick={() => selectTxn(t.id === selectedId ? null : t.id)}
                aria-expanded={selectedId === t.id}
                aria-controls={`txn-${t.id}`}
              >
                <span className="history__amount">
                  {formatCurrency(t.amount, t.currency)}
                </span>
                <span className={`history__status history__status--${t.status}`}>
                  {STATUS_LABELS[t.status] ?? t.status}
                </span>
                <span className="history__time">
                  {formatTimestamp(t.timestamp)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected ? (
        <TransactionDetail
          txn={selected}
          onClose={() => selectTxn(null)}
        />
      ) : null}
    </section>
  );
}
