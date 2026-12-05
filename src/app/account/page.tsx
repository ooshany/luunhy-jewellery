
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";

export default function AccountPage() {
  const [loading, setLoading] = useState(true);
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const getCustomer = async () => {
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
      setLoading(false);
    };

    getCustomer();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fcfaf6] text-[#30271f]">
        Loading your account...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fcfaf6] px-6 py-12 text-[#30271f]">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2d8c9] pb-6">
          <Link href="/" className="font-serif text-3xl tracking-widest">
            LUUNHY
          </Link>

          <button
            onClick={handleLogout}
            className="border border-[#30271f] px-5 py-3 text-xs tracking-widest hover:bg-[#30271f] hover:text-white"
          >
            LOG OUT
          </button>
        </header>

        <section className="py-14">
          <p className="text-xs tracking-[0.3em] text-[#a88b5b]">
            CUSTOMER ACCOUNT
          </p>

          <h1 className="mt-4 font-serif text-4xl">
            Welcome, {customerName}
          </h1>

          <p className="mt-3 text-[#796f64]">{email}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <Link
              href="/my-orders"
              className="border border-[#e2d8c9] bg-white p-8 transition hover:border-[#a88b5b]"
            >
              <h2 className="font-serif text-2xl">My Orders</h2>
              <p className="mt-3 text-sm text-[#796f64]">
                View your purchases, payment confirmation and order status.
              </p>
              <p className="mt-6 text-xs tracking-widest text-[#a88b5b]">
                VIEW ORDERS →
              </p>
            </Link>

            <Link
              href="/"
              className="border border-[#e2d8c9] bg-white p-8 transition hover:border-[#a88b5b]"
            >
              <h2 className="font-serif text-2xl">Continue Shopping</h2>
              <p className="mt-3 text-sm text-[#796f64]">
                Explore our jewellery collections.
              </p>
              <p className="mt-6 text-xs tracking-widest text-[#a88b5b]">
                EXPLORE COLLECTION →
              </p>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

