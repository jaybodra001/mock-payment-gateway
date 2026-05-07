"use client";

import type { CardType } from "@/types";

interface CardPreviewProps {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cardType: CardType;
}

const CARD_LABELS: Record<CardType, string> = {
  visa: "VISA",
  mastercard: "Mastercard",
  amex: "AMEX",
  unknown: "CARD",
};

function paddedNumber(cardNumber: string, type: CardType): string {
  const digits = cardNumber.replace(/\D/g, "");
  if (type === "amex") {
    const padded = digits.padEnd(15, "•");
    return [
      padded.slice(0, 4),
      padded.slice(4, 10),
      padded.slice(10, 15),
    ].join(" ");
  }
  const padded = digits.padEnd(16, "•");
  return padded.replace(/(.{4})/g, "$1 ").trim();
}

export function CardPreview({
  cardholderName,
  cardNumber,
  expiry,
  cardType,
}: CardPreviewProps) {
  return (
    <div
      className={`card-preview card-preview--${cardType}`}
      aria-label="Card preview"
      role="img"
    >
      <div className="card-preview__top">
        <span className="card-preview__chip" aria-hidden="true" />
        <span className="card-preview__brand">{CARD_LABELS[cardType]}</span>
      </div>

      <div className="card-preview__number">
        {paddedNumber(cardNumber, cardType)}
      </div>

      <div className="card-preview__bottom">
        <div>
          <div className="card-preview__small-label">Cardholder</div>
          <div className="card-preview__value">
            {cardholderName.trim() || "FULL NAME"}
          </div>
        </div>
        <div>
          <div className="card-preview__small-label">Expires</div>
          <div className="card-preview__value">{expiry || "MM/YY"}</div>
        </div>
      </div>
    </div>
  );
}
