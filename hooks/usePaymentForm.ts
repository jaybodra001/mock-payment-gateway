"use client";

import { useCallback, useMemo, useState } from "react";
import type { Currency } from "@/types";
import { formatCardNumber, formatExpiry } from "@/utils/card";
import {
  type FieldErrors,
  type FormValues,
  isFormValid,
  validateAll,
} from "@/utils/validation";

const initialValues: FormValues = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
  amount: "",
  currency: "INR",
};

type FieldName = keyof FormValues;

export function usePaymentForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [touched, setTouched] = useState<Record<FieldName, boolean>>({
    cardholderName: false,
    cardNumber: false,
    expiry: false,
    cvv: false,
    amount: false,
    currency: false,
  });

  const errors: FieldErrors = useMemo(() => validateAll(values), [values]);
  const valid = isFormValid(errors);

  const setField = useCallback(
    (name: FieldName, raw: string) => {
      setValues((prev) => {
        let next = raw;
        if (name === "cardNumber") next = formatCardNumber(raw);
        else if (name === "expiry") next = formatExpiry(raw);
        else if (name === "cvv") next = raw.replace(/\D/g, "").slice(0, 4);
        return { ...prev, [name]: next };
      });
    },
    [],
  );

  const setCurrency = useCallback((currency: Currency) => {
    setValues((prev) => ({ ...prev, currency }));
  }, []);

  const blur = useCallback((name: FieldName) => {
    setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
  }, []);

  const touchAll = useCallback(() => {
    setTouched({
      cardholderName: true,
      cardNumber: true,
      expiry: true,
      cvv: true,
      amount: true,
      currency: true,
    });
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setTouched({
      cardholderName: false,
      cardNumber: false,
      expiry: false,
      cvv: false,
      amount: false,
      currency: false,
    });
  }, []);

  // Show an error only after the user has interacted with the field.
  const visibleError = (name: FieldName): string | undefined =>
    touched[name] ? errors[name] : undefined;

  return {
    values,
    errors,
    visibleError,
    valid,
    setField,
    setCurrency,
    blur,
    touchAll,
    reset,
  };
}
