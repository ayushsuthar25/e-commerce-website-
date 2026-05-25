'use client';

import { useState } from "react";
import type { User } from "./Store";

type PaymentMode = "cod" | "card" | "gpay" | "phonepe";

type PaymentPageProps = {
  itemCount: number;
  totalPrice: number;
  formatPrice: (value: number) => string;
  user: User | null;
  onSignIn: () => void;
  onBack: () => void;
  onComplete: (paymentMode: PaymentMode) => Promise<void>;
};

const paymentModes: { id: PaymentMode; label: string; detail: string }[] = [
  { id: "cod", label: "Cash on Delivery", detail: "Pay when your order arrives." },
  { id: "card", label: "Card", detail: "Use debit or credit card." },
  { id: "gpay", label: "GPay", detail: "Pay using Google Pay UPI." },
  { id: "phonepe", label: "PhonePe", detail: "Pay using PhonePe UPI." },
];

export default function PaymentPage({
  itemCount,
  totalPrice,
  formatPrice,
  user,
  onSignIn,
  onBack,
  onComplete,
}: PaymentPageProps) {
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("cod");
  const selectedMode = paymentModes.find((mode) => mode.id === paymentMode);
  const completePayment = async () => {
    const modeName = selectedMode?.label ?? "Payment";
    const message =
      paymentMode === "cod"
        ? `Order placed successfully with Cash on Delivery. Amount: ${formatPrice(totalPrice)}.`
        : `Payment completed successfully using ${modeName}. Amount paid: ${formatPrice(totalPrice)}.`;

    window.alert(message);
    await onComplete(paymentMode);
  };

  return (
    <main className="page-view">
      <div className="section-header">
        <p className="eyebrow">Payment</p>
        <h1>{user ? `Complete payment, ${user.name}` : "Complete payment"}</h1>
        <p>
          {user
            ? `Order updates will be sent to ${user.contact}.`
            : "Login or create an account first so we can recognize your order details."}
        </p>
      </div>

      <section className="checkout-layout">
        <form className="payment-panel">
          {!user && (
            <div className="auth-status">
              <strong>Login required</strong>
              <span>Existing users can login. New users can create an account before payment.</span>
              <button type="button" className="button button-secondary" onClick={onSignIn}>
                Login / Sign up
              </button>
            </div>
          )}

          <div className="payment-methods">
            {paymentModes.map((mode) => (
              <button
                type="button"
                key={mode.id}
                className={`payment-option ${paymentMode === mode.id ? "active" : ""}`}
                onClick={() => setPaymentMode(mode.id)}
              >
                <strong>{mode.label}</strong>
                <span>{mode.detail}</span>
              </button>
            ))}
          </div>

          {paymentMode === "card" && (
            <>
              <label>
                Card holder name
                <input type="text" placeholder="Full name" defaultValue={user?.name ?? ""} />
              </label>
              <label>
                Card number
                <input type="text" inputMode="numeric" placeholder="1234 5678 9012 3456" />
              </label>
              <div className="form-grid">
                <label>
                  Expiry
                  <input type="text" placeholder="MM/YY" />
                </label>
                <label>
                  CVV
                  <input type="password" inputMode="numeric" placeholder="123" />
                </label>
              </div>
            </>
          )}

          {(paymentMode === "gpay" || paymentMode === "phonepe") && (
            <label>
              UPI ID
              <input
                type="text"
                placeholder={paymentMode === "gpay" ? "yourname@okaxis" : "yourname@ybl"}
                defaultValue={paymentMode === "gpay" ? "" : ""}
              />
            </label>
          )}

          {paymentMode === "cod" && (
            <div className="auth-status">
              <strong>Cash on Delivery selected</strong>
              <span>Keep the full amount ready when the delivery partner arrives.</span>
            </div>
          )}

          <label>
            Delivery address
            <textarea placeholder="House number, street, city, PIN code" rows={4} />
          </label>
          <button
            type="button"
            className="button button-primary"
            disabled={itemCount === 0 || !user}
            onClick={completePayment}
          >
            {paymentMode === "cod" ? "Place order" : `Pay ${formatPrice(totalPrice)}`}
          </button>
        </form>

        <aside className="summary-panel">
          <h2>Payment summary</h2>
          <div className="summary-line">
            <span>Items</span>
            <strong>{itemCount}</strong>
          </div>
          <div className="summary-line">
            <span>Delivery</span>
            <strong>Free</strong>
          </div>
          <div className="summary-line">
            <span>Payment mode</span>
            <strong>{selectedMode?.label}</strong>
          </div>
          <div className="summary-total">
            <span>Amount</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <button type="button" className="button button-ghost" onClick={onBack}>
            Back to cart
          </button>
        </aside>
      </section>
    </main>
  );
}
