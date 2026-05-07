"use client";

import { Field } from "./Field";
import type { CardType } from "@/types";

interface CardInputProps {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  cardType: CardType;
  errors: {
    cardholderName?: string;
    cardNumber?: string;
    expiry?: string;
    cvv?: string;
  };
  disabled?: boolean;
  onChange: (
    field: "cardholderName" | "cardNumber" | "expiry" | "cvv",
    value: string,
  ) => void;
  onBlur: (
    field: "cardholderName" | "cardNumber" | "expiry" | "cvv",
  ) => void;
}

const CARD_LABELS: Record<CardType, string> = {
  visa: "VISA",
  mastercard: "Mastercard",
  amex: "Amex",
  unknown: "",
};

export function CardInput({
  cardholderName,
  cardNumber,
  expiry,
  cvv,
  cardType,
  errors,
  disabled,
  onChange,
  onBlur,
}: CardInputProps) {
  const cvvLength = cardType === "amex" ? 4 : 3;

  return (
    <div className="card-input">
      <Field
        id="cardholderName"
        label="Cardholder name"
        error={errors.cardholderName}
      >
        {(p) => (
          <input
            {...p}
            type="text"
            className="input"
            autoComplete="cc-name"
            placeholder="Jane Doe"
            value={cardholderName}
            disabled={disabled}
            onChange={(e) => onChange("cardholderName", e.target.value)}
            onBlur={() => onBlur("cardholderName")}
          />
        )}
      </Field>

      <Field id="cardNumber" label="Card number" error={errors.cardNumber}>
        {(p) => (
          <div className="input-wrap">
            <input
              {...p}
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              className="input input--mono"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              disabled={disabled}
              onChange={(e) => onChange("cardNumber", e.target.value)}
              onBlur={() => onBlur("cardNumber")}
            />
            {cardType !== "unknown" ? (
              <span
                className={`badge badge--${cardType}`}
                aria-label={`Detected card type: ${CARD_LABELS[cardType]}`}
              >
                {CARD_LABELS[cardType]}
              </span>
            ) : null}
          </div>
        )}
      </Field>

      <div className="row">
        <Field id="expiry" label="Expiry (MM/YY)" error={errors.expiry}>
          {(p) => (
            <input
              {...p}
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              className="input input--mono"
              placeholder="MM/YY"
              maxLength={5}
              value={expiry}
              disabled={disabled}
              onChange={(e) => onChange("expiry", e.target.value)}
              onBlur={() => onBlur("expiry")}
            />
          )}
        </Field>

        <Field
          id="cvv"
          label="CVV"
          error={errors.cvv}
          hint={`${cvvLength} digits`}
        >
          {(p) => (
            <input
              {...p}
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              className="input input--mono"
              placeholder={"•".repeat(cvvLength)}
              maxLength={cvvLength}
              value={cvv}
              disabled={disabled}
              onChange={(e) => onChange("cvv", e.target.value)}
              onBlur={() => onBlur("cvv")}
            />
          )}
        </Field>
      </div>
    </div>
  );
}
