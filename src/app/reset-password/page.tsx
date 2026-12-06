
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";

export default function ResetPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") || "");
    const confirmPassword = String(
      formData.get("confirm_password") || ""
    );

    if (password.length < 6) {
      setErrorMessage("Password must contain at least 6 characters.");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        throw error;
      }

      setMessage(
        "Your password has been updated successfully. You can now log in with your new password."
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update your password. Please try again."
      );
    } finally {
      setLoading(false);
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

        {/* Reset password card */}
        <div className="mt-12 rounded-[28px] border border-[#70404b] bg-[#32131d]/90 p-7 shadow-2xl shadow-black/20 sm:p-10">

          {/* Heading */}
          <div className="text-center">
            <p className="text-[9px] font-semibold tracking-[0.35em] text-[#d47788]">
              ACCOUNT SECURITY
            </p>

            <h1 className="mt-4 text-3xl font-light tracking-wide sm:text-4xl">
              Reset Password
            </h1>

            <p className="mt-4 text-sm font-light leading-6 text-[#c8b3b7]">
              Create a new password to securely access your Luunhy account.
            </p>
          </div>

          {/* Password form */}
          <form onSubmit={handleReset} className="mt-9 space-y-5">

            <label className="block text-xs font-medium tracking-wide text-[#f3e8e9]">
              New Password *
              <input
                required
                name="password"
                type="password"
                minLength={6}
                autoComplete="new-password"
                className={inputClass}
                placeholder="Enter your new password"
              />
            </label>

            <label className="block text-xs font-medium tracking-wide text-[#f3e8e9]">
              Confirm New Password *
              <input
                required
                name="confirm_password"
                type="password"
                minLength={6}
                autoComplete="new-password"
                className={inputClass}
                placeholder="Confirm your new password"
              />
            </label>

            <p className="text-xs text-[#b99da3]">
              Your password must contain at least 6 characters.
            </p>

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
            {message && (
              <div
                role="status"
                className="rounded-2xl border border-green-400/30 bg-green-950/30 p-4 text-sm leading-6 text-green-200"
              >
                {message}
              </div>
            )}

            {/* Update button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-full bg-[#a9475b] px-8 py-5 text-[10px] font-semibold tracking-[0.25em] text-white transition hover:-translate-y-0.5 hover:bg-[#c16a7b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "UPDATING PASSWORD..." : "UPDATE PASSWORD"}
              {!loading && <span className="text-base">↗</span>}
            </button>
          </form>

          {/* Login link */}
          <div className="mt-9 border-t border-[#70404b] pt-7 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[#d6a0a5] transition hover:text-white"
            >
              ← BACK TO SIGN IN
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
