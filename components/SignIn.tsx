'use client';

import { FormEvent, useState } from "react";
import type { User } from "./Store";

type AuthMode = "login" | "signup";

export type AuthCredentials = {
  mode: AuthMode;
  name: string;
  contact: string;
  password: string;
};

type SignInProps = {
  currentUser: User | null;
  onSignIn: (credentials: AuthCredentials) => Promise<void>;
  onSignOut: () => void;
};

export default function SignIn({ currentUser, onSignIn, onSignOut }: SignInProps) {
  const [mode, setMode] = useState<AuthMode>(currentUser ? "login" : "signup");
  const [name, setName] = useState(currentUser?.name ?? "");
  const [contact, setContact] = useState(currentUser?.contact ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!contact.trim() || password.length < 4) {
      setError("Enter your email or mobile number and at least 4 password characters.");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      setError("Enter your full name to create a new account.");
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setError("Password and confirm password must match.");
      return;
    }

    await onSignIn({
      mode,
      name: name.trim() || currentUser?.name || contact.trim().split("@")[0],
      contact: contact.trim(),
      password,
    });
  };

  return (
    <main className="page-view auth-page">
      <section className="auth-panel">
        <p className="eyebrow">Account</p>
        <h1>{currentUser ? `Welcome, ${currentUser.name}` : mode === "signup" ? "Create account" : "Login to vivo Store"}</h1>
        <p className="page-lead">
          {currentUser
            ? "Your account is recognized on this device."
            : mode === "signup"
              ? "New customers can create an account and continue to checkout."
              : "Existing customers can login and continue shopping."}
        </p>

        {!currentUser && (
          <div className="auth-tabs" aria-label="Account options">
            <button
              type="button"
              className={mode === "signup" ? "active" : ""}
              onClick={() => {
                setMode("signup");
                setError("");
              }}
            >
              Create account
            </button>
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Login
            </button>
          </div>
        )}

        {currentUser && (
          <div className="auth-status">
            <strong>Signed in as</strong>
            <span>{currentUser.contact}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={submitLogin}>
          {(mode === "signup" || currentUser) && (
            <label>
              Full name
              <input type="text" placeholder="Aayush Suthar" value={name} onChange={(event) => setName(event.target.value)} />
            </label>
          )}
          <label>
            Email or mobile number
            <input
              type="text"
              placeholder="you@example.com"
              value={contact}
              onChange={(event) => setContact(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {mode === "signup" && (
            <label>
              Confirm password
              <input
                type="password"
                placeholder="Enter password again"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
            </label>
          )}
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="button button-primary">
            {currentUser ? "Update account" : mode === "signup" ? "Create account" : "Login"}
          </button>
          {currentUser && (
            <button type="button" className="button button-ghost" onClick={onSignOut}>
              Sign out
            </button>
          )}
        </form>
      </section>
    </main>
  );
}
