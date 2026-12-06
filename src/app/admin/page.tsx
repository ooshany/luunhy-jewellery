
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  total: number;
  payment_status: string;
  order_status: string;
  created_at: string;
};

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Load all customer orders
  async function loadOrders() {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await fetch("/api/admin/orders", {
        cache: "no-store",
      });

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load orders.");
      }

      setOrders(result.orders ?? []);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  // Verify customer bank transfer
  async function verifyPayment(orderId: string) {
    const confirmed = window.confirm(
      "Have you checked the bank transfer receipt and confirmed the payment?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "verify_payment",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Payment verification failed.");
      }

      window.alert("Payment verified successfully!");

      await loadOrders();
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    }
  }

  // Update customer order status
  async function updateOrderStatus(
    orderId: string,
    newStatus: string
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to change the order status to "${newStatus}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "update_status",
          order_status: newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to update order status."
        );
      }

      window.alert("Order status updated successfully!");

      await loadOrders();
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    }
  }

  // Load dashboard when page opens
  useEffect(() => {
    loadOrders();
  }, []);

  // Dashboard calculations
  const pendingPayments = orders.filter(
    (order) => order.payment_status.toLowerCase() === "pending"
  ).length;

  const verifiedPayments = orders.filter(
    (order) => order.payment_status.toLowerCase() === "verified"
  ).length;

  const totalSales = orders
    .filter(
      (order) => order.payment_status.toLowerCase() === "verified"
    )
    .reduce((total, order) => total + Number(order.total), 0);

  const formatPrice = (amount: number) =>
    `LKR ${Number(amount).toLocaleString("en-LK")}`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-LK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const getPaymentStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "verified":
        return "border-green-400/30 bg-green-950/40 text-green-200";
      case "pending":
        return "border-yellow-400/30 bg-yellow-950/30 text-yellow-200";
      default:
        return "border-[#70404b] bg-[#32131d] text-[#d6a0a5]";
    }
  };

  const getOrderStyle = (status: string) => {
    if (status === "Delivered") {
      return "border-green-400/30 bg-green-950/40 text-green-200";
    }

    if (status === "Shipped" || status === "Ready for Dispatch") {
      return "border-blue-400/30 bg-blue-950/40 text-blue-200";
    }

    if (status === "Processing") {
      return "border-[#d47788]/40 bg-[#a9475b]/20 text-[#f0bdc5]";
    }

    return "border-yellow-400/30 bg-yellow-950/30 text-yellow-200";
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#260b13] px-5 py-8 text-white sm:px-8 md:py-12">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Header */}
        <header className="flex flex-col justify-between gap-7 border-b border-[#70404b] pb-8 lg:flex-row lg:items-center">

          <div>
            <Link href="/" className="inline-block">
              <span className="text-3xl font-light tracking-[0.25em]">
                LUUNHY
                <span className="text-[#d47788]">.</span>
              </span>

              <span className="mt-2 block text-[8px] tracking-[0.5em] text-[#d6a0a5]">
                JEWELLERY
              </span>
            </Link>

            <p className="mt-7 text-[9px] font-semibold tracking-[0.35em] text-[#d47788]">
              BUSINESS MANAGEMENT
            </p>

            <h1 className="mt-3 text-3xl font-light tracking-wide sm:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-3 text-sm font-light text-[#b99da3]">
              Manage your jewellery business and customer orders.
            </p>
          </div>

          {/* Header actions */}
          <div className="flex flex-wrap gap-3">

            <Link
              href="/admin/products"
              className="inline-flex items-center justify-center rounded-full bg-[#a9475b] px-6 py-3.5 text-[9px] font-semibold tracking-[0.15em] text-white transition hover:-translate-y-0.5 hover:bg-[#c16a7b]"
            >
              MANAGE PRODUCTS ↗
            </Link>

            <button
              onClick={loadOrders}
              disabled={loading}
              className="rounded-full border border-[#70404b] px-6 py-3.5 text-[9px] font-semibold tracking-[0.15em] text-[#f0cbd1] transition hover:border-[#d47788] hover:bg-[#3b1924] disabled:opacity-50"
            >
              {loading ? "LOADING..." : "↻ REFRESH"}
            </button>

            <Link
              href="/"
              className="rounded-full border border-[#d6a0a5] px-6 py-3.5 text-[9px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#d6a0a5] hover:text-[#260b13]"
            >
              VIEW WEBSITE ↗
            </Link>
          </div>
        </header>

        {/* Loading */}
        {loading && (
          <div className="mt-12 rounded-[24px] border border-[#70404b] bg-[#32131d] px-6 py-20 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#70404b] border-t-[#d47788]" />

            <p className="mt-5 text-sm text-[#d6a0a5]">
              Loading your dashboard...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && errorMessage && (
          <div className="mt-10 rounded-[24px] border border-red-400/30 bg-red-950/30 p-6 text-sm text-red-200">
            <p>{errorMessage}</p>

            <button
              onClick={loadOrders}
              className="mt-4 rounded-full border border-red-300/40 px-5 py-2.5 text-xs transition hover:bg-red-900/40"
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {/* Dashboard content */}
        {!loading && !errorMessage && (
          <>
            {/* Welcome heading */}
            <section className="mb-8 mt-10">
              <p className="text-[9px] font-semibold tracking-[0.3em] text-[#d47788]">
                OVERVIEW
              </p>

              <h2 className="mt-3 text-2xl font-light sm:text-3xl">
                Your business at a glance.
              </h2>

              <p className="mt-2 text-xs text-[#a98c93]">
                Here is the latest overview of your customer orders and payments.
              </p>
            </section>

            {/* Summary cards */}
            <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              <div className="rounded-[24px] border border-[#70404b] bg-[#32131d] p-6 transition hover:-translate-y-1 hover:border-[#a9475b]">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b99da3]">
                    TOTAL ORDERS
                  </p>
                  <span className="text-2xl text-[#d47788]">◇</span>
                </div>

                <h3 className="mt-6 text-4xl font-light tabular-nums">
                  {orders.length}
                </h3>

                <p className="mt-3 text-[10px] text-[#8f6d76]">
                  All customer orders
                </p>
              </div>

              <div className="rounded-[24px] border border-[#70404b] bg-[#32131d] p-6 transition hover:-translate-y-1 hover:border-[#a9475b]">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b99da3]">
                    PENDING PAYMENTS
                  </p>
                  <span className="text-2xl text-yellow-300">◷</span>
                </div>

                <h3 className="mt-6 text-4xl font-light tabular-nums">
                  {pendingPayments}
                </h3>

                <p className="mt-3 text-[10px] text-[#8f6d76]">
                  Awaiting payment verification
                </p>
              </div>

              <div className="rounded-[24px] border border-[#70404b] bg-[#32131d] p-6 transition hover:-translate-y-1 hover:border-[#a9475b]">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b99da3]">
                    VERIFIED PAYMENTS
                  </p>
                  <span className="text-2xl text-green-300">✓</span>
                </div>

                <h3 className="mt-6 text-4xl font-light tabular-nums">
                  {verifiedPayments}
                </h3>

                <p className="mt-3 text-[10px] text-[#8f6d76]">
                  Successfully verified transfers
                </p>
              </div>

              <div className="rounded-[24px] border border-[#70404b] bg-[#32131d] p-6 transition hover:-translate-y-1 hover:border-[#a9475b]">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-semibold tracking-[0.2em] text-[#b99da3]">
                    VERIFIED SALES
                  </p>
                  <span className="text-2xl text-[#d47788]">↗</span>
                </div>

                <h3 className="mt-6 text-2xl font-light text-[#e8b7bd] sm:text-3xl">
                  {formatPrice(totalSales)}
                </h3>

                <p className="mt-3 text-[10px] text-[#8f6d76]">
                  Total verified order value
                </p>
              </div>

            </section>

            {/* Customer orders */}
            <section className="mt-14">

              <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[9px] font-semibold tracking-[0.3em] text-[#d47788]">
                    ORDER MANAGEMENT
                  </p>

                  <h2 className="mt-3 text-3xl font-light tracking-wide">
                    Customer Orders
                  </h2>

                  <p className="mt-2 text-xs text-[#a98c93]">
                    View purchase requests, verify payments and manage order progress.
                  </p>
                </div>

                <span className="w-fit rounded-full border border-[#70404b] bg-[#32131d] px-5 py-2.5 text-[10px] text-[#d6a0a5]">
                  {orders.length} ORDERS
                </span>
              </div>

              <div className="overflow-hidden rounded-[24px] border border-[#70404b] bg-[#32131d]">

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px] text-left text-sm">

                    <thead className="bg-[#3b1924] text-[9px] font-semibold tracking-[0.2em] text-[#d6a0a5]">
                      <tr>
                        <th className="px-6 py-5">ORDER</th>
                        <th className="px-6 py-5">CUSTOMER</th>
                        <th className="px-6 py-5">DATE</th>
                        <th className="px-6 py-5">TOTAL</th>
                        <th className="px-6 py-5">PAYMENT</th>
                        <th className="px-6 py-5">ORDER STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map((order) => (
                        <tr
                          key={order.id}
                          className="border-t border-[#70404b]/70 transition hover:bg-[#3b1924]/60"
                        >

                          <td className="px-6 py-6">
                            <span className="font-medium tracking-wide text-white">
                              {order.order_number}
                            </span>
                          </td>

                          <td className="px-6 py-6">
                            <p className="font-medium text-white">
                              {order.customer_name}
                            </p>

                            <p className="mt-1 text-xs text-[#a98c93]">
                              {order.email}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-6 py-6 text-xs text-[#c8b3b7]">
                            {formatDate(order.created_at)}
                          </td>

                          <td className="whitespace-nowrap px-6 py-6 font-medium text-[#e8b7bd]">
                            {formatPrice(order.total)}
                          </td>

                          {/* Payment verification */}
                          <td className="px-6 py-6">
                            <div className="flex flex-col items-start gap-3">

                              <span
                                className={`rounded-full border px-4 py-2 text-[9px] font-semibold tracking-wide ${getPaymentStyle(
                                  order.payment_status
                                )}`}
                              >
                                {order.payment_status.toUpperCase()}
                              </span>

                              {order.payment_status.toLowerCase() === "pending" && (
                                <button
                                  onClick={() => verifyPayment(order.id)}
                                  className="rounded-full bg-[#a9475b] px-4 py-2.5 text-[9px] font-semibold tracking-wider text-white transition hover:bg-[#c16a7b]"
                                >
                                  ✓ VERIFY PAYMENT
                                </button>
                              )}
                            </div>
                          </td>

                          {/* Order status management */}
                          <td className="px-6 py-6">
                            <div className="flex flex-col items-start gap-3">

                              <span
                                className={`rounded-full border px-4 py-2 text-[9px] font-semibold tracking-wide ${getOrderStyle(
                                  order.order_status
                                )}`}
                              >
                                {order.order_status.toUpperCase()}
                              </span>

                              {order.payment_status.toLowerCase() === "verified" &&
                                order.order_status !== "Delivered" && (
                                  <select
                                    defaultValue=""
                                    aria-label={`Update status for order ${order.order_number}`}
                                    onChange={(event) => {
                                      const newStatus = event.target.value;

                                      if (newStatus) {
                                        updateOrderStatus(order.id, newStatus);
                                      }

                                      event.target.value = "";
                                    }}
                                    className="max-w-full rounded-full border border-[#70404b] bg-[#260b13] px-4 py-2.5 text-[10px] text-white outline-none transition focus:border-[#d47788]"
                                  >
                                    <option value="" disabled>
                                      Update status
                                    </option>

                                    {order.order_status === "Processing" && (
                                      <option value="Ready for Dispatch">
                                        Ready for Dispatch
                                      </option>
                                    )}

                                    {order.order_status === "Ready for Dispatch" && (
                                      <option value="Shipped">
                                        Shipped
                                      </option>
                                    )}

                                    {order.order_status === "Shipped" && (
                                      <option value="Delivered">
                                        Delivered
                                      </option>
                                    )}
                                  </select>
                                )}
                            </div>
                          </td>

                        </tr>
                      ))}

                      {orders.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-20 text-center"
                          >
                            <p className="text-3xl text-[#d47788]">◇</p>

                            <p className="mt-4 text-sm text-white">
                              No customer orders yet.
                            </p>

                            <p className="mt-2 text-xs text-[#a98c93]">
                              New purchase requests will appear here.
                            </p>
                          </td>
                        </tr>
                      )}

                    </tbody>
                  </table>
                </div>
              </div>

              <p className="mt-4 text-[10px] text-[#8f6d76]">
                Payment verification must only be completed after checking the customer's bank transfer receipt.
              </p>
            </section>
          </>
        )}

        {/* Footer */}
        <footer className="mt-16 border-t border-[#70404b] py-7 text-center">
          <p className="text-[9px] tracking-[0.25em] text-[#8f6d76]">
            LUUNHY JEWELLERY · ADMINISTRATION
          </p>
        </footer>

      </div>
    </main>
  );
}
