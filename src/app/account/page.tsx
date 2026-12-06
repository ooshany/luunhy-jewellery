
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";

export default function AccountPage() {
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const getCustomer = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getUser();

        if (error || !data.user) {
          window.location.href = "/login";
          return;
        }

        setCustomerName(
          data.user.user_metadata?.full_name || "Valued Customer"
        );
        setEmail(data.user.email || "");
      } catch {
        window.location.href = "/login";
        return;
      } finally {
        setLoading(false);
      }
    };

    getCustomer();
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    setErrorMessage("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      window.location.href = "/";
    } catch {
      setErrorMessage("Unable to log out. Please try again.");
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#260b13] text-sm tracking-widest text-[#d6a0a5]">
        LOADING YOUR ACCOUNT...
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#260b13] px-5 py-10 text-white sm:px-8 sm:py-14">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-5xl">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-5 border-b border-[#70404b] pb-7">
          <Link href="/" className="block">
            <span className="text-3xl font-light tracking-[0.25em]">
              LUUNHY
            </span>
            <span className="mt-2 block text-[8px] tracking-[0.5em] text-[#d6a0a5]">
              JEWELLERY
            </span>
          </Link>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-full border border-[#a9475b] px-7 py-3 text-[10px] font-semibold tracking-[0.2em] text-[#f0cbd1] transition hover:bg-[#a9475b] hover:text-white disabled:opacity-50"
          >
            {loggingOut ? "LOGGING OUT..." : "LOG OUT"}
          </button>
        </header>

        {/* Welcome section */}
        <section className="py-14 sm:py-16">
          <p className="text-[10px] font-semibold tracking-[0.35em] text-[#d47788]">
            CUSTOMER ACCOUNT
          </p>

          <h1 className="mt-5 text-3xl font-light leading-tight sm:text-5xl">
            Welcome back,
            <span className="mt-2 block text-[#d6a0a5]">
              {customerName}
            </span>
          </h1>

          <p className="mt-5 text-sm text-[#c8b3b7]">
            Manage your account and keep track of your Luunhy purchases.
          </p>

          {/* Customer profile */}
          <div className="mt-10 flex flex-col gap-4 rounded-[24px] border border-[#70404b] bg-[#32131d]/90 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#a9475b] text-xl font-light text-white">
              {customerName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-[9px] tracking-[0.3em] text-[#d47788]">
                YOUR PROFILE
              </p>

              <h2 className="mt-2 text-lg font-medium">
                {customerName}
              </h2>

              <p className="mt-1 break-all text-sm text-[#c8b3b7]">
                {email}
              </p>
            </div>

            <div className="sm:ml-auto">
              <span className="inline-flex rounded-full border border-[#70404b] px-4 py-2 text-[9px] tracking-[0.2em] text-[#d6a0a5]">
                REGISTERED CUSTOMER
              </span>
            </div>
          </div>

          {/* Error message */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-400/40 bg-red-950/40 p-4 text-sm text-red-200"
            >
              {errorMessage}
            </div>
          )}

          {/* Account options */}
          <div className="mt-10 grid gap-6 sm:grid-cols-2">

            {/* My Orders */}
            <Link
              href="/my-orders"
              className="group rounded-[24px] border border-[#70404b] bg-[#32131d]/90 p-7 transition duration-300 hover:-translate-y-1 hover:border-[#d47788] hover:bg-[#3b1924] sm:p-9"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#a9475b]/20 text-2xl text-[#d6a0a5]">
                ♡
              </div>

              <h2 className="mt-7 text-2xl font-light">
                My Orders
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#c8b3b7]">
                View your purchases, payment confirmations and order status.
                Stay updated on your jewellery orders.
              </p>

              <div className="mt-8 flex items-center gap-3 text-[10px] font-semibold tracking-[0.2em] text-[#d6a0a5] transition group-hover:text-white">
                VIEW MY ORDERS
                <span className="text-base transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>

            {/* Continue Shopping */}
            <Link
              href="/"
              className="group rounded-[24px] border border-[#70404b] bg-[#32131d]/90 p-7 transition duration-300 hover:-translate-y-1 hover:border-[#d47788] hover:bg-[#3b1924] sm:p-9"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#a9475b]/20 text-2xl text-[#d6a0a5]">
                ✧
              </div>

              <h2 className="mt-7 text-2xl font-light">
                Continue Shopping
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#c8b3b7]">
                Discover elegant jewellery, beautiful gemstones and
                exclusive collections at Luunhy.
              </p>

              <div className="mt-8 flex items-center gap-3 text-[10px] font-semibold tracking-[0.2em] text-[#d6a0a5] transition group-hover:text-white">
                EXPLORE COLLECTION
                <span className="text-base transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#70404b] py-8 text-center">
          <Link
            href="/"
            className="text-[10px] tracking-[0.25em] text-[#d6a0a5] transition hover:text-white"
          >
            ← BACK TO HOME
          </Link>

          <p className="mt-5 text-[9px] tracking-[0.25em] text-[#8f6d76]">
            LUUNHY JEWELLERY · ELEGANCE IN EVERY DETAIL
          </p>
        </footer>
      </div>
    </main>
  );
}
