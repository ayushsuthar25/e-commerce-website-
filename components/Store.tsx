'use client';

import Image from "next/image";
import { useEffect, useState } from "react";
import CartPage from "./CartPage";
import PaymentPage from "./PaymentPage";
import SignIn, { type AuthCredentials } from "./SignIn";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type User = {
  name: string;
  contact: string;
};

export type Product = {
  id: string;
  name: string;
  category: "Phone" | "Headphones";
  description: string;
  price: number;
  image: string;
  specs: string[];
};

type View = "store" | "signin" | "cart" | "payment";

const products: Product[] = [
  {
    id: "vivo-v30",
    name: "vivo V30 5G",
    category: "Phone",
    description: "Slim 5G phone with bright AMOLED display and portrait camera.",
    price: 33999,
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
    specs: ["50MP camera", "80W fast charge"],
  },
  {
    id: "vivo-y200",
    name: "vivo Y200e 5G",
    category: "Phone",
    description: "Everyday 5G phone with long battery life and smooth scrolling.",
    price: 19999,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
    specs: ["120Hz display", "5000mAh battery"],
  },
  {
    id: "vivo-t3",
    name: "vivo T3 Pro",
    category: "Phone",
    description: "Performance-focused phone for gaming, streaming, and multitasking.",
    price: 24999,
    image: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=900&q=80",
    specs: ["Turbo processor", "Curved AMOLED"],
  },
  {
    id: "vivo-y18",
    name: "vivo Y18",
    category: "Phone",
    description: "Budget-friendly smartphone with a large display and clean design.",
    price: 8999,
    image: "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?auto=format&fit=crop&w=900&q=80",
    specs: ["HD+ display", "All-day battery"],
  },
  {
    id: "vivo-buds-2",
    name: "vivo Buds 2",
    category: "Headphones",
    description: "Deep bass audio, active noise cancellation, comfy fit.",
    price: 3499,
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=80",
    specs: ["ANC support", "Low-latency mode"],
  },
  {
    id: "vivo-neckband-pro",
    name: "vivo Wireless Neckband Pro",
    category: "Headphones",
    description: "Lightweight neckband with punchy bass and quick magnetic controls.",
    price: 1999,
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=900&q=80",
    specs: ["18-hour playtime", "Fast pairing"],
  },
  {
    id: "vivo-studio-max",
    name: "vivo Studio Max",
    category: "Headphones",
    description: "Over-ear wireless headphones for music, movies, and calls.",
    price: 5999,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    specs: ["40mm drivers", "Soft ear cushions"],
  },
];

export default function Store() {
  const [storeProducts, setStoreProducts] = useState<Product[]>(products);
  const [cart, setCart] = useState<Product[]>([]);
  const [message, setMessage] = useState("");
  const [view, setView] = useState<View>("store");
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    window.queueMicrotask(() => {
      const savedUser = window.localStorage.getItem("vivo-store-user");

      if (!savedUser) {
        return;
      }

      try {
        setUser(JSON.parse(savedUser) as User);
      } catch {
        window.localStorage.removeItem("vivo-store-user");
      }
    });
  }, []);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/products`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Products request failed");
        }

        return response.json() as Promise<Product[]>;
      })
      .then(setStoreProducts)
      .catch(() => {
        setMessage("Using local products. Start Express backend for live API data.");
        window.setTimeout(() => setMessage(""), 2600);
      });
  }, []);

  const addToCart = (product: Product) => {
    setCart((current) => [...current, product]);
    setMessage(`${product.name} added to cart.`);
    window.setTimeout(() => setMessage(""), 2200);
  };

  const clearCart = () => {
    setCart([]);
    setMessage("Cart cleared.");
    window.setTimeout(() => setMessage(""), 2200);
  };

  const removeFromCart = (productId: string) => {
    setCart((current) => {
      const index = current.findIndex((item) => item.id === productId);

      if (index === -1) {
        return current;
      }

      return [...current.slice(0, index), ...current.slice(index + 1)];
    });
  };

  const signInUser = async (credentials: AuthCredentials) => {
    const endpoint = credentials.mode === "signup" ? "signup" : "login";

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorBody = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(errorBody?.message ?? "Backend auth failed");
      }

      const nextUser = (await response.json()) as User;
      setUser(nextUser);
      window.localStorage.setItem("vivo-store-user", JSON.stringify(nextUser));
      setMessage(`Welcome, ${nextUser.name}. Connected to Express backend.`);
    } catch (error) {
      const fallbackUser = {
        name: credentials.name,
        contact: credentials.contact,
      };

      setUser(fallbackUser);
      window.localStorage.setItem("vivo-store-user", JSON.stringify(fallbackUser));
      setMessage(
        error instanceof Error
          ? `${error.message} Using local login for now.`
          : `Welcome, ${fallbackUser.name}. Backend is offline, using local login.`
      );
    }

    setView("store");
    window.setTimeout(() => setMessage(""), 2600);
  };

  const signOutUser = () => {
    setUser(null);
    window.localStorage.removeItem("vivo-store-user");
    setMessage("Signed out.");
    setView("store");
    window.setTimeout(() => setMessage(""), 2200);
  };

  const formatPrice = (value: number) => `Rs. ${value.toLocaleString("en-IN")}`;
  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);
  const featuredProduct = storeProducts[0];
  const cartItems = cart.reduce<Record<string, number>>((acc, item) => {
    acc[item.name] = (acc[item.name] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-phone" />
            <span className="brand-sound" />
          </span>
          <div>
            <strong>VivoHub</strong>
            <span>Mobiles & Audio</span>
          </div>
        </div>
        <nav className="nav">
          <button type="button" onClick={() => setView("store")}>
            Products
          </button>
          {user ? (
            <button type="button" onClick={signOutUser}>
              Sign out
            </button>
          ) : (
            <button type="button" onClick={() => setView("signin")}>
              Login / Sign up
            </button>
          )}
          <button type="button" onClick={() => setView("cart")}>
            Cart ({cart.length})
          </button>
          <button type="button" onClick={() => setView("payment")}>
            Payment
          </button>
        </nav>
        {user && (
          <div className="account-pill">
            <span>{getInitials(user.name)}</span>
            <strong>{user.name}</strong>
          </div>
        )}
      </header>

      {view === "signin" && <SignIn currentUser={user} onSignIn={signInUser} onSignOut={signOutUser} />}

      {view === "cart" && (
        <CartPage
          cart={cart}
          formatPrice={formatPrice}
          onBack={() => setView("store")}
          onCheckout={() => setView("payment")}
          onClear={clearCart}
          onRemove={removeFromCart}
        />
      )}

      {view === "payment" && (
        <PaymentPage
          itemCount={cart.length}
          totalPrice={totalPrice}
          formatPrice={formatPrice}
          user={user}
          onSignIn={() => setView("signin")}
          onBack={() => setView("cart")}
          onComplete={async (paymentMode) => {
            if (user) {
              try {
                await fetch(`${API_BASE_URL}/api/orders`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    user,
                    items: cart,
                    totalPrice,
                    paymentMode,
                  }),
                });
              } catch (error) {
                setMessage(
                  error instanceof Error
                    ? `Order completed locally. ${error.message}`
                    : "Order completed locally. Express backend is offline."
                );
                window.setTimeout(() => setMessage(""), 2600);
              }
            }

            setCart([]);
            setView("store");
          }}
        />
      )}

      {view === "store" && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow">New Collection</p>
              <h1 className="hero-title">
                Discover the latest vivo devices with stunning display and fast charging.
              </h1>
              <p className="hero-text">
                Explore premium smartphones, audio gear, and accessories in a clean vivo-style storefront. Add items to your cart instantly and keep shopping with confidence.
              </p>
              <div className="actions">
                <a href="#products" className="button button-primary">
                  Shop products
                </a>
                <button type="button" className="button button-ghost" onClick={() => setView("signin")}>
                  {user ? `Hi, ${user.name}` : "Login / Sign up"}
                </button>
              </div>
              <div className="hero-metrics">
                <div>
                  <span>5G</span>
                  <p>Phones ready</p>
                </div>
                <div>
                  <span>64MP</span>
                  <p>Ultra clear camera</p>
                </div>
                <div>
                  <span>ANC</span>
                  <p>Audio gear</p>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="phone-card">
                <div className="phone-header">
                  <span>New</span>
                  <strong>{featuredProduct.name}</strong>
                </div>
                <div className="phone-image">
                  <Image src={featuredProduct.image} alt={featuredProduct.name} width={520} height={420} priority />
                </div>
                <div className="phone-info">
                  {featuredProduct.specs.map((spec) => (
                    <p key={spec}>{spec}</p>
                  ))}
                </div>
                <div className="phone-footer">
                  <span>{formatPrice(featuredProduct.price)}</span>
                  <button className="button button-primary" onClick={() => addToCart(featuredProduct)}>
                    Add to cart
                  </button>
                </div>
              </div>
              <div className="cart-panel">
                <div className="cart-panel-title">My cart</div>
                <div className="cart-totals">
                  <span>{cart.length} items</span>
                  <strong>{formatPrice(totalPrice)}</strong>
                </div>
                <div className="cart-items">
                  {Object.entries(cartItems).length === 0 ? (
                    <p>Your cart is empty.</p>
                  ) : (
                    Object.entries(cartItems).map(([name, count]) => (
                      <div key={name} className="cart-item">
                        <span>{name}</span>
                        <strong>x{count}</strong>
                      </div>
                    ))
                  )}
                </div>
                <button type="button" className="button button-secondary" onClick={clearCart}>
                  Clear cart
                </button>
                <button type="button" className="button button-primary" onClick={() => setView("cart")}>
                  View cart
                </button>
                {message && <div className="toast">{message}</div>}
              </div>
            </div>
          </section>

          <section id="products" className="section">
            <div className="section-header">
              <h2>Top picks</h2>
              <p>Choose from phones, earbuds, and headphones with clear store pricing.</p>
            </div>

            <div className="product-grid">
              {storeProducts.map((product) => (
                <article key={product.id} className="product-card">
                  <div className="product-card-top">
                    <div className="product-avatar">
                      <Image src={product.image} alt={product.name} width={120} height={120} />
                    </div>
                    <div>
                      <span className="product-category">{product.category}</span>
                      <p className="product-name">{product.name}</p>
                      <p className="product-desc">{product.description}</p>
                    </div>
                  </div>
                  <div className="product-footer">
                    <span className="product-price">{formatPrice(product.price)}</span>
                    <button className="button button-primary" onClick={() => addToCart(product)}>
                      Add to cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="features" className="section features-grid">
            <article className="feature-card">
              <h3>Immersive display</h3>
              <p>Wide-screen AMOLED panels for crisp video and gaming.</p>
            </article>
            <article className="feature-card">
              <h3>Fast charging</h3>
              <p>44W support to keep your phone ready in minutes.</p>
            </article>
            <article className="feature-card">
              <h3>Smart audio</h3>
              <p>Premium sound quality for music, calls, and media.</p>
            </article>
          </section>

          <section id="contact" className="section contact">
            <div>
              <h2>Need help choosing?</h2>
              <p>Contact our support team and we will recommend the best phone or headphones for your needs.</p>
            </div>
            <a href="mailto:support@vivostore.com" className="button button-primary">
              Contact support
            </a>
          </section>

          <footer>Built with Next.js, React, HTML, and CSS. Vivo-inspired storefront design.</footer>
        </>
      )}
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}
