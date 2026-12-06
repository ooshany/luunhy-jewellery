
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";

type Order = {
  id: string;
  order_number: string;
  payment_status: string;
  order_status: string;
  total: number;
  created_at: string;
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const supabase = createClient();

        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (userError || !userData.user) {
          window.location.href = "/login";
          return;
        }

        const { data, error } = await supabase
          .from("orders")
          .select(
            "id, order_number, payment_status, order_status, total, created_at"
          )
          .eq("customer_id", userData.user.id)
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        setOrders(data || []);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load your orders. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const getStatusStyle = (status: string) => {
    const normalizedStatus = status.toLowerCase();

    if (
      normalizedStatus.includes("verified") ||
      normalizedStatus.includes("delivered")
    ) {
      return "border-green-400/30 bg-green-950/30 text-green-200";
    }

    if (
      normalizedStatus.includes("pending") ||
      normalizedStatus.includes("payment")
    ) {
      return "border-yellow-400/30 bg-yellow-950/30 text-yellow-200";
    }

    if (
      normalizedStatus.includes("processing") ||
      normalizedStatus.includes("shipped") ||
      normalizedStatus.includes("dispatch")
    ) {
      return "border-[#d47788]/30 bg-[#a9475b]/20 text-[#f0cbd1]";
    }

    return "border-[#70404b] bg-[#260b13] text-[#d6a0a5]";
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#260b13] text-sm tracking-widest text-[#d6a0a5]">
        LOADING YOUR ORDERS...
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

          <Link
            href="/account"
            className="rounded-full border border-[#a9475b] px-6 py-3 text-[10px] font-semibold tracking-[0.2em] text-[#f0cbd1] transition hover:bg-[#a9475b] hover:text-white"
          >
            MY ACCOUNT
          </Link>
        </header>

        {/* Page heading */}
        <section className="py-12 sm:py-16">
          <p className="text-[10px] font-semibold tracking-[0.35em] text-[#d47788]">
            YOUR PURCHASE HISTORY
          </p>

          <h1 className="mt-5 text-4xl font-light sm:text-5xl">
            My Orders
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-[#c8b3b7]">
            Keep track of your purchases, payment confirmations and delivery
            updates. Your Luunhy jewellery journey starts here.
          </p>

          {/* Order count */}
          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#70404b] bg-[#32131d] px-5 py-3">
            <span className="text-[10px] tracking-[0.2em] text-[#c8b3b7]">
              TOTAL ORDERS
            </span>

            <span className="text-sm font-semibold text-[#d6a0a5]">
              {orders.length}
            </span>
          </div>
        </section>

        {/* Error message */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-8 rounded-2xl border border-red-400/40 bg-red-950/40 p-5 text-sm leading-6 text-red-200"
          >
            Unable to load your orders: {errorMessage}
          </div>
        )}

        {/* Empty state */}
        {!errorMessage && orders.length === 0 && (
          <div className="rounded-[28px] border border-[#70404b] bg-[#32131d]/90 px-7 py-14 text-center sm:px-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#a9475b]/20 text-3xl text-[#d6a0a5]">
              ♡
            </div>

            <h2 className="mt-7 text-2xl font-light">
              No Orders Yet
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#c8b3b7]">
              You haven't placed any orders yet. Explore our jewellery
              collection and discover something special.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#a9475b] px-8 py-4 text-[10px] font-semibold tracking-[0.2em] transition hover:bg-[#c16a7b]"
            >
              EXPLORE COLLECTION
              <span></span>
            </Link>
          </div>
        )}

        {/* Orders list */}
        {!errorMessage && orders.length > 0 && (
          <div className="space-y-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-[24px] border border-[#70404b] bg-[#32131d]/90 p-6 transition hover:border-[#a9475b] sm:p-8"
              >
                {/* Order number and total */}
                <div className="flex flex-wrap items-start justify-between gap-5">
                  <div>
                    <p className="text-[9px] font-semibold tracking-[0.3em] text-[#d47788]">
                      ORDER NUMBER
                    </p>

                    <h2 className="mt-3 break-all text-xl font-light tracking-wide sm:text-2xl">
                      {order.order_number}
                    </h2>

                    <p className="mt-3 text-xs text-[#b99da3]">
                      Placed on{" "}
                      {new Date(order.created_at).toLocaleDateString(
                        "en-LK",
                        {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-[9px] tracking-[0.25em] text-[#b99da3]">
                      ORDER TOTAL
                    </p>

                    <p className="mt-3 text-xl font-light text-white sm:text-2xl">
                      LKR{" "}
                      {Number(order.total).toLocaleString("en-LK", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>

                {/* Status information */}
                <div className="mt-7 grid gap-5 border-t border-[#70404b] pt-6 sm:grid-cols-2">

                  {/* Payment status */}
                  <div className="rounded-2xl border border-[#70404b]/70 bg-[#260b13]/60 p-5">
                    <p className="text-[9px] font-semibold tracking-[0.25em] text-[#b99da3]">
                      PAYMENT STATUS
                    </p>

                    <span
                      className={`mt-4 inline-flex rounded-full border px-4 py-2 text-xs font-medium ${getStatusStyle(
                        order.payment_status
                      )}`}
                    >
                      {order.payment_status}
                    </span>

                    <p className="mt-3 text-xs leading-5 text-[#b99da3]">
                      {order.payment_status.toLowerCase() === "verified"
                        ? "Your bank transfer has been confirmed."
                        : "Your payment is awaiting verification."}
                    </p>
                  </div>

                  {/* Order status */}
                  <div className="rounded-2xl border border-[#70404b]/70 bg-[#260b13]/60 p-5">
                    <p className="text-[9px] font-semibold tracking-[0.25em] text-[#b99da3]">
                      ORDER STATUS
                    </p>

                    <span
                      className={`mt-4 inline-flex rounded-full border px-4 py-2 text-xs font-medium ${getStatusStyle(
                        order.order_status
                      )}`}
                    >
                      {order.order_status}
                    </span>

                    <p className="mt-3 text-xs leading-5 text-[#b99da3]">
                      Follow the progress of your jewellery order here.
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 border-t border-[#70404b] py-8 text-center">
          <Link
            href="/"
            className="text-[10px] tracking-[0.25em] text-[#d6a0a5] transition hover:text-white"
          >
            ← CONTINUE SHOPPING
          </Link>

          <p className="mt-5 text-[9px] tracking-[0.25em] text-[#8f6d76]">
            LUUNHY JEWELLERY · ELEGANCE IN EVERY DETAIL
          </p>
        </footer>
      </div>
    </main>
  );
}
