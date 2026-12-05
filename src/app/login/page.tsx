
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

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fcfaf6] px-6 py-16 text-[#30271f]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="block text-center font-serif text-3xl tracking-widest"
        >
          LUUNHY
        </Link>

        <p className="mt-3 text-center text-xs tracking-[0.3em] text-[#a88b5b]">
          JEWELLERY
        </p>

        <div className="mt-10 border border-[#e2d8c9] bg-white p-8 sm:p-10">
          <h1 className="text-center font-serif text-3xl">
            Welcome Back
          </h1>

          <p className="mt-3 text-center text-sm text-[#796f64]">
            Sign in to access your Luunhy account.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <label className="block text-sm">
              Email Address *
              <input
                required
                name="email"
                type="email"
                autoComplete="email"
                className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                placeholder="your@email.com"
              />
            </label>

            <label className="block text-sm">
              Password *
              <input
                required
                name="password"
                type="password"
                autoComplete="current-password"
                className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                placeholder="Enter your password"
              />
            </label>

            <div className="text-right">
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={resetLoading}
                className="text-xs text-[#a88b5b] hover:underline disabled:opacity-60"
              >
                {resetLoading ? "SENDING LINK..." : "Forgot Password?"}
              </button>
            </div>

            {errorMessage && (
              <p className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

            {successMessage && (
              <p className="border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                {successMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#30271f] px-6 py-4 text-xs tracking-widest text-white transition hover:bg-[#a88b5b] disabled:opacity-60"
            >
              {loading ? "SIGNING IN..." : "LOGIN"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#796f64]">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#a88b5b] hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>

        <Link
          href="/"
          className="mt-7 block text-center text-xs tracking-widest text-[#a88b5b] hover:underline"
        >
          ← BACK TO HOME
        </Link>
      </div>
    </main>
  );
}
