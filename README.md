# Payment Gateway UI

A Next.js (App Router) + TypeScript payment gateway UI with a fully simulated
backend. No third-party payment SDKs are used — `/api/pay` is a Next route
handler that randomises success / failure / timeout outcomes server-side, and
the frontend manages the entire payment lifecycle (idle → processing →
success / failed / timeout) plus retry, idempotency and persistent history.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict, no `any`)
- **Zustand** for shared state (lifecycle status, transaction history, current attempt)
- Plain CSS (no UI kit) — responsive at 375px and 1280px

## Setup

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run typecheck    # tsc --noEmit
```

Node 18.18+ recommended (developed against Node 22).

## Folder structure

```
app/
  api/pay/route.ts      # mock gateway: 60% success, 25% fail, 15% timeout (8s)
  layout.tsx, page.tsx  # entry
  globals.css
components/             # CardInput, CardPreview, AmountInput,
                        # PaymentForm, StatusScreen,
                        # TransactionHistory, TransactionDetail, Field
hooks/
  usePaymentForm.ts     # form values + per-field validation
  usePayment.ts         # submit/retry, AbortController (6s), error mapping
store/
  paymentStore.ts       # zustand: status, history, hydrate from localStorage
types/index.ts          # PaymentPayload, Transaction, PaymentStatus, CardType
utils/
  card.ts               # detection, formatting, Luhn
  validation.ts         # field validators
  format.ts             # Intl currency / timestamp
  storage.ts            # localStorage adapter (typed, defensive parse)
```

No business logic lives in JSX — components only render and dispatch. All
formatting, validation and API calls are in `utils/` or `hooks/`.

## How it works

### Payment lifecycle

`PaymentStatus = "idle" | "processing" | "success" | "failed" | "timeout"`.

- The form is shown when status is `idle`.
- On submit, `usePayment.submit()` generates a `transactionId` with
  `crypto.randomUUID()`, pushes a `processing` transaction into the store
  (which immediately persists to `localStorage`), and POSTs to `/api/pay`.
- A `StatusScreen` replaces the form and shows the live state — spinner,
  result heading, reason and attempt count.

### Mock gateway (`app/api/pay/route.ts`)

Server-side random roll:
- ≈ 60% → respond `success` after ~2s
- ≈ 25% → respond `failed` with one of several reason strings after ~2s
- ≈ 15% → sleep ~8s (intended to be aborted by the client)

The route uses the request's `AbortSignal` so when the client cancels, the
server stops sleeping instead of running the full 8s.

### Frontend timeout

`usePayment` wraps every `fetch` call in an `AbortController` set to **6s**.
On `AbortError` the lifecycle goes to `timeout`. Network errors map to a
friendly message — raw error objects are never surfaced.

### Retry & idempotency

- `transactionId` is generated **once** per payment attempt sequence on the
  frontend with `crypto.randomUUID()`.
- Every retry reuses the same id, so the history list stays a single row
  whose `attempts` counter increments rather than duplicating.
- Retries are capped at **3 attempts**; after the third failure the retry
  button disappears and a final-failure message is shown.
- `Attempt N of 3` is displayed on every failure / timeout screen.

### Transaction history

- Stored in Zustand and mirrored to `localStorage` (`pg.transactions.v1`)
  on every state change.
- Hydrated on mount with a defensive `JSON.parse` + per-field type guard,
  so corrupt entries are dropped silently rather than crashing the app.
- Clicking any row toggles a detail panel showing id, amount, status,
  reason, attempts, masked card (last 4), cardholder and timestamp.

### Validation

Per-field, real-time:
- **Cardholder** — required, ≥ 2 chars, letters / spaces / `. ' -` only.
- **Card number** — 13–19 digits, Luhn-validated, length adjusted by brand
  (Visa / Mastercard 16, Amex 15). Auto-formats with spaces (`4 4 4 4` or
  Amex `4 6 5`).
- **Expiry** — `MM/YY`, 1–12 month, not in the past, ≤ +20 years.
- **CVV** — 3 digits, **4 for Amex**.
- **Amount** — positive number, ≤ 1,000,000, max 2 decimals.
- **Currency** — INR or USD (selector).

Errors only show after the user has interacted with the field (`onBlur` or
form-submit-with-invalid). The submit button is disabled while any field is
invalid. Brand badge appears on the card number input as soon as detection
locks in.

### Accessibility

- Every input has a visible `<label>` linked by `htmlFor`.
- Errors use `aria-describedby` and `role="alert"`.
- Inputs set `aria-invalid` when a field has an error.
- Result screens use `role="status" aria-live="polite"`; focus moves to the
  result heading on every status change so screen-reader users land on the
  outcome immediately. After reset, focus returns to the submit button.
- Inputs use semantic `autocomplete` values (`cc-name`, `cc-number`,
  `cc-exp`, `cc-csc`).

### Responsiveness

Layout is a single column on mobile (≤ 960px) and a two-column grid
(form + history) on desktop. Inputs stack at ≤ 480px.

## Choice of state library

I chose **Zustand** over Redux Toolkit because the global state surface is
small (current status, current transaction id, history, selected detail) and
Zustand has near-zero boilerplate — no provider, no slices, no action types.
Local form state (input values, touched flags) lives in `useState` via a
custom hook, as the brief allows. RTK would also have been valid; the
boilerplate cost just isn't repaid here.

## Assumptions

- Test cards are not Luhn-perfect by chance — using `4242 4242 4242 4242`
  (Visa) and `5555 5555 5555 4444` (Mastercard) and `3782 822463 10005` (Amex)
  works for end-to-end testing.
- "Past 3 attempts" means three POST attempts total per transaction id, not
  three retries on top of the initial.
- The mock backend is intentionally non-deterministic; tests should mock
  `Math.random` if a deterministic outcome is needed.
- localStorage is a simple persistence layer for demo purposes — there is
  no encryption or PII redaction. The cardholder name is stored; full card
  number, CVV and expiry are not (only last 4 + brand are kept).

## What I would improve given more time

- **Tests** — at minimum, unit tests for `utils/card.ts` (Luhn, brand
  detection edge cases, formatting) and `utils/validation.ts`, plus a
  React Testing Library suite for the retry / abort flow with
  `MSW` mocking the route.
- **Server-side idempotency** — currently the server is stateless. A real
  gateway would dedupe on `transactionId`; here a retry simply re-rolls.
- **Saved-card list / wallet** with proper PCI-compliant storage (this
  demo intentionally stays out of that territory).
- **Currency formatting in input** — show the symbol inside the field as
  the user types.
- **Better error taxonomy** — distinguish `network`, `timeout`, `validation`,
  `gateway` failures with separate UI affordances.
- **Telemetry** — log lifecycle transitions to help debug stuck payments.
- **Internationalisation** of UI strings.
- **Polish** — animated transitions between form and status screen,
  reduced-motion support, dark/light theme toggle.
