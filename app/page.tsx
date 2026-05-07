import { PaymentForm } from "@/components/PaymentForm";
import { TransactionHistory } from "@/components/TransactionHistory";

export default function Home() {
  return (
    <main className="page">
      <header className="page__header">
        <h1 className="page__title">Payment Gateway</h1>
        <p className="page__subtitle">
          Demo gateway with simulated success, failure and timeout outcomes.
        </p>
      </header>

      <div className="page__grid">
        <section
          aria-label="Payment form"
          className="page__panel page__panel--form"
        >
          <PaymentForm />
        </section>

        <aside className="page__panel page__panel--history">
          <TransactionHistory />
        </aside>
      </div>
    </main>
  );
}
