"use client";

import type { Transaction } from "@/types";
import { formatCurrency, formatTimestamp } from "@/utils/format";

interface TransactionDetailProps {
  txn: Transaction;
  onClose: () => void;
}

export function TransactionDetail({ txn, onClose }: TransactionDetailProps) {
  return (
    <div
      className="txn-detail"
      id={`txn-${txn.id}`}
      role="region"
      aria-label="Transaction details"
    >
      <div className="txn-detail__header">
        <h3 className="txn-detail__title">Transaction details</h3>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={onClose}
          aria-label="Close transaction details"
        >
          Close
        </button>
      </div>
      <dl className="txn-detail__list">
        <div>
          <dt>ID</dt>
          <dd className="mono">{txn.id}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{formatCurrency(txn.amount, txn.currency)}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{txn.status}</dd>
        </div>
        {txn.reason ? (
          <div>
            <dt>Reason</dt>
            <dd>{txn.reason}</dd>
          </div>
        ) : null}
        <div>
          <dt>Attempts</dt>
          <dd>{txn.attempts}</dd>
        </div>
        <div>
          <dt>Card</dt>
          <dd>
            {txn.cardType.toUpperCase()} •••• {txn.cardLast4}
          </dd>
        </div>
        <div>
          <dt>Cardholder</dt>
          <dd>{txn.cardholderName}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{formatTimestamp(txn.timestamp)}</dd>
        </div>
      </dl>
    </div>
  );
}
