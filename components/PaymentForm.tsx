"use client";

import { useEffect, useRef } from "react";
import { CardInput } from "./CardInput";
import { CardPreview } from "./CardPreview";
import { AmountInput } from "./AmountInput";
import { StatusScreen } from "./StatusScreen";
import { usePaymentForm } from "@/hooks/usePaymentForm";
import { usePayment } from "@/hooks/usePayment";
import { detectCardType } from "@/utils/card";

export function PaymentForm() {
  const form = usePaymentForm();
  const payment = usePayment();
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const cardType = detectCardType(form.values.cardNumber);

  // After a payment completes (success / final failure), we want focus to land
  // on the result screen. When the user resets, focus returns to the submit button.
  useEffect(() => {
    if (payment.status === "idle") {
      submitButtonRef.current?.focus();
    }
  }, [payment.status]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.valid || payment.status === "processing") {
      form.touchAll();
      return;
    }
    await payment.submit({
      cardholderName: form.values.cardholderName,
      cardNumber: form.values.cardNumber,
      expiry: form.values.expiry,
      cvv: form.values.cvv,
      amount: Number(form.values.amount),
      currency: form.values.currency,
    });
  };

  const onRetry = async () => {
    await payment.retry();
  };

  const onDone = () => {
    form.reset();
    payment.reset();
  };

  if (payment.status !== "idle") {
    return (
      <StatusScreen
        status={payment.status}
        attempts={payment.attempts}
        maxAttempts={payment.maxAttempts}
        reason={payment.lastReason ?? undefined}
        canRetry={payment.canRetry}
        onRetry={onRetry}
        onDone={onDone}
      />
    );
  }

  const formDisabled = false;

  return (
    <form className="payment-form" onSubmit={onSubmit} noValidate>
      <CardPreview
        cardholderName={form.values.cardholderName}
        cardNumber={form.values.cardNumber}
        expiry={form.values.expiry}
        cardType={cardType}
      />

      <CardInput
        cardholderName={form.values.cardholderName}
        cardNumber={form.values.cardNumber}
        expiry={form.values.expiry}
        cvv={form.values.cvv}
        cardType={cardType}
        errors={{
          cardholderName: form.visibleError("cardholderName"),
          cardNumber: form.visibleError("cardNumber"),
          expiry: form.visibleError("expiry"),
          cvv: form.visibleError("cvv"),
        }}
        disabled={formDisabled}
        onChange={form.setField}
        onBlur={form.blur}
      />

      <AmountInput
        amount={form.values.amount}
        currency={form.values.currency}
        amountError={form.visibleError("amount")}
        currencyError={form.visibleError("currency")}
        disabled={formDisabled}
        onAmountChange={(v) => form.setField("amount", v)}
        onCurrencyChange={form.setCurrency}
        onAmountBlur={() => form.blur("amount")}
      />

      <button
        ref={submitButtonRef}
        type="submit"
        className="btn btn--primary"
        disabled={!form.valid}
      >
        Pay now
      </button>
    </form>
  );
}
