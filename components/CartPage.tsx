'use client';

import Image from "next/image";
import type { Product } from "./Store";

type CartPageProps = {
  cart: Product[];
  formatPrice: (value: number) => string;
  onBack: () => void;
  onCheckout: () => void;
  onClear: () => void;
  onRemove: (productId: string) => void;
};

export default function CartPage({
  cart,
  formatPrice,
  onBack,
  onCheckout,
  onClear,
  onRemove,
}: CartPageProps) {
  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <main className="page-view">
      <div className="section-header">
        <p className="eyebrow">Shopping cart</p>
        <h1>Your cart</h1>
        <p>{cart.length === 0 ? "Your cart is empty." : `${cart.length} item added to your cart.`}</p>
      </div>

      <section className="checkout-layout">
        <div className="cart-list">
          {cart.length === 0 ? (
            <div className="empty-state">Add a product from the store to see it here.</div>
          ) : (
            cart.map((item, index) => (
              <article className="cart-row" key={`${item.id}-${index}`}>
                <Image src={item.image} alt={item.name} width={92} height={92} />
                <div>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                </div>
                <strong>{formatPrice(item.price)}</strong>
                <button type="button" className="button button-ghost" onClick={() => onRemove(item.id)}>
                  Remove
                </button>
              </article>
            ))
          )}
        </div>

        <aside className="summary-panel">
          <h2>Order summary</h2>
          <div className="summary-line">
            <span>Subtotal</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <div className="summary-line">
            <span>Delivery</span>
            <strong>Free</strong>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
          <button type="button" className="button button-primary" disabled={cart.length === 0} onClick={onCheckout}>
            Checkout
          </button>
          <button type="button" className="button button-secondary" onClick={onClear}>
            Clear cart
          </button>
          <button type="button" className="button button-ghost" onClick={onBack}>
            Continue shopping
          </button>
        </aside>
      </section>
    </main>
  );
}
