
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setMessage("");
    setErrorMessage("");
    setLoading(true);

    const form = event.currentTarget;
    const formData = new FormData(event.currentTarget);

    const fullName = String(formData.get("full_name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(
      formData.get("confirm_password") || ""
    );

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must contain at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        window.location.href = "/account";
        return;
      }

      setMessage(
        "Your account has been created. Please check your email for the confirmation link before logging in."
      );
      form.reset();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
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
            Create Account
          </h1>

          <p className="mt-3 text-center text-sm text-[#796f64]">
            Join Luunhy Jewellery and keep track of your orders.
          </p>

          <form onSubmit={handleRegister} className="mt-8 space-y-5">
            <label className="block text-sm">
              Full Name *
              <input
                required
                name="full_name"
                type="text"
                autoComplete="name"
                className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                placeholder="Enter your full name"
              />
            </label>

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
                autoComplete="new-password"
                minLength={6}
                className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                placeholder="At least 6 characters"
              />
            </label>

            <label className="block text-sm">
              Confirm Password *
              <input
                required
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                placeholder="Enter your password again"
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
              {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#796f64]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#a88b5b] hover:underline"
            >
              Sign In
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
