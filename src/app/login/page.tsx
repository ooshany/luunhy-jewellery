
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      window.location.href = "/account";
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to sign in."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const emailInput = document.querySelector<HTMLInputElement>(
      'input[name="email"]'
    );

    const email = emailInput?.value.trim() || "";

    setErrorMessage("");
    setSuccessMessage("");

    if (!email) {
      setErrorMessage("Please enter your email address first.");
      return;
    }

    setResetLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setSuccessMessage(
        "If an account exists with this email, a password reset link will be sent. Please check your inbox."
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to send the password reset email."
      );
    } finally {
      setResetLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-2xl border border-[#70404b] bg-[#260b13] px-5 py-4 text-sm text-white placeholder:text-[#a98c93] outline-none transition focus:border-[#d47788] focus:ring-1 focus:ring-[#d47788]";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#260b13] px-5 py-14 text-white sm:px-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-md">

        {/* Brand */}
        <Link href="/" className="block text-center">
          <span className="text-4xl font-light tracking-[0.28em]">
            LUUNHY
          </span>

          <span className="mt-3 block text-[9px] tracking-[0.5em] text-[#d6a0a5]">
            JEWELLERY
          </span>
        </Link>

        {/* Login card */}
        <div className="mt-12 rounded-[28px] border border-[#70404b] bg-[#32131d]/90 p-7 shadow-2xl shadow-black/20 sm:p-10">

          {/* Heading */}
          <div className="text-center">
            <p className="text-[9px] font-semibold tracking-[0.35em] text-[#d47788]">
              WELCOME TO LUUNHY
            </p>

            <h1 className="mt-4 text-3xl font-light tracking-wide sm:text-4xl">
              Welcome Back
            </h1>

            <p className="mt-4 text-sm font-light leading-6 text-[#c8b3b7]">
              Sign in to discover your account and manage your purchases.
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={handleLogin} className="mt-9 space-y-6">

            <label className="block text-xs font-medium tracking-wide text-[#f3e8e9]">
              Email Address *
              <input
                required
                name="email"
                type="email"
                autoComplete="email"
                className={inputClass}
                placeholder="your@email.com"
              />
            </label>

            <label className="block text-xs font-medium tracking-wide text-[#f3e8e9]">
              Password *
              <input
                required
                name="password"
                type="password"
                autoComplete="current-password"
                className={inputClass}
                placeholder="Enter your password"
              />
            </label>

            {/* Forgot password */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={resetLoading}
                className="text-xs text-[#d6a0a5] transition hover:text-white hover:underline disabled:opacity-60"
              >
                {resetLoading ? "SENDING RESET LINK..." : "Forgot Password?"}
              </button>
            </div>

            {/* Error message */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-2xl border border-red-400/40 bg-red-950/40 p-4 text-sm leading-6 text-red-200"
              >
                {errorMessage}
              </div>
            )}

            {/* Success message */}
            {successMessage && (
              <div
                role="status"
                className="rounded-2xl border border-green-400/30 bg-green-950/30 p-4 text-sm leading-6 text-green-200"
              >
                {successMessage}
              </div>
            )}

            {/* Login button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#a9475b] px-8 py-5 text-[10px] font-semibold tracking-[0.25em] text-white transition hover:-translate-y-0.5 hover:bg-[#c16a7b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "SIGNING IN..." : "SIGN IN"}
              {!loading && <span className="text-base">↗</span>}
            </button>
          </form>

          {/* Register link */}
          <div className="mt-9 border-t border-[#70404b] pt-7 text-center">
            <p className="text-sm text-[#c8b3b7]">
              Don't have an account?
            </p>

            <Link
              href="/register"
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#d6a0a5] transition hover:text-white"
            >
              CREATE AN ACCOUNT <span>↗</span>
            </Link>
          </div>
        </div>

        {/* Back to home */}
        <Link
          href="/"
          className="mt-9 flex items-center justify-center gap-3 text-[10px] tracking-[0.25em] text-[#d6a0a5] transition hover:text-white"
        >
          <span>←</span> BACK TO HOME
        </Link>

        <p className="mt-12 text-center text-[9px] tracking-[0.25em] text-[#8f6d76]">
          LUUNHY JEWELLERY · ELEGANCE IN EVERY DETAIL
        </p>
      </div>
    </main>
  );
}
