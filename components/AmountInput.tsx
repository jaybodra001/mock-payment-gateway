"use client";

import type { Currency } from "@/types";
import { Field } from "./Field";

interface AmountInputProps {
  amount: string;
  currency: Currency;
  amountError?: string;
  currencyError?: string;
  disabled?: boolean;
  onAmountChange: (value: string) => void;
  onCurrencyChange: (value: Currency) => void;
  onAmountBlur: () => void;
}

export function AmountInput({
  amount,
  currency,
  amountError,
  currencyError,
  disabled,
  onAmountChange,
  onCurrencyChange,
  onAmountBlur,
}: AmountInputProps) {
  return (
    <div className="row">
      <Field id="amount" label="Amount" error={amountError}>
        {(p) => (
          <input
            {...p}
            type="text"
            inputMode="decimal"
            className="input"
            placeholder="0.00"
            value={amount}
            disabled={disabled}
            onChange={(e) => onAmountChange(e.target.value)}
            onBlur={onAmountBlur}
          />
        )}
      </Field>

      <Field id="currency" label="Currency" error={currencyError}>
        {(p) => (
          <select
            {...p}
            className="input"
            value={currency}
            disabled={disabled}
            onChange={(e) => onCurrencyChange(e.target.value as Currency)}
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        )}
      </Field>
    </div>
  );
}
