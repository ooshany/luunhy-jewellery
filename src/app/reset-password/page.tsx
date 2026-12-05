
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
    const confirmPassword = String(formData.get("confirm_password") || "");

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
      const { error } = await supabase.auth.updateUser({ password });

      if (error) throw error;

      setMessage("Your password has been updated successfully. You can now log in.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to update your password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fcfaf6] px-6 py-16 text-[#30271f]">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-center font-serif text-3xl tracking-widest">
          LUUNHY
        </Link>

        <p className="mt-3 text-center text-xs tracking-[0.3em] text-[#a88b5b]">
          JEWELLERY
        </p>

        <div className="mt-10 border border-[#e2d8c9] bg-white p-8 sm:p-10">
          <h1 className="text-center font-serif text-3xl">Reset Password</h1>

          <p className="mt-3 text-center text-sm text-[#796f64]">
            Create a new password for your Luunhy account.
          </p>

          <form onSubmit={handleReset} className="mt-8 space-y-5">
            <label className="block text-sm">
              New Password *
              <input
                required
                name="password"
                type="password"
                minLength={6}
                autoComplete="new-password"
                className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                placeholder="Enter your new password"
              />
            </label>

            <label className="block text-sm">
              Confirm New Password *
              <input
                required
                name="confirm_password"
                type="password"
                minLength={6}
                autoComplete="new-password"
                className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                placeholder="Confirm your new password"
              />
            </label>

            {errorMessage && (
              <p className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

            {message && (
              <p className="border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#30271f] px-6 py-4 text-xs tracking-widest text-white transition hover:bg-[#a88b5b] disabled:opacity-60"
            >
              {loading ? "UPDATING..." : "UPDATE PASSWORD"}
            </button>
          </form>

          <Link
            href="/login"
            className="mt-7 block text-center text-sm text-[#a88b5b] hover:underline"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
}
