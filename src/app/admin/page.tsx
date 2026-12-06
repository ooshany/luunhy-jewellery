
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

  return (
    <main className="min-h-screen bg-[#fcfaf6] p-6 text-[#30271f] md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="flex flex-col justify-between gap-5 border-b border-[#e9e2d7] pb-7 md:flex-row md:items-center">
          <div>
            <p className="text-xs tracking-[0.3em] text-[#a88b5b]">
              LUUNHY JEWELLERY
            </p>

            <h1 className="mt-2 font-serif text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-[#796f64]">
              Manage your jewellery business and customer orders.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/products"
              className="bg-[#a88b5b] px-5 py-3 text-xs tracking-widest text-white transition hover:bg-[#927548]"
            >
              MANAGE PRODUCTS
            </Link>

            <button
              onClick={loadOrders}
              disabled={loading}
              className="border border-[#c9b99e] px-5 py-3 text-xs tracking-widest transition hover:bg-[#f3eee6] disabled:opacity-50"
            >
              REFRESH
            </button>

            <Link
              href="/"
              className="bg-[#30271f] px-5 py-3 text-xs tracking-widest text-white transition hover:bg-[#a88b5b]"
            >
              VIEW WEBSITE
            </Link>
          </div>
        </header>

        {/* Loading */}
        {loading && (
          <p className="py-16 text-center text-sm text-[#796f64]">
            Loading dashboard...
          </p>
        )}

        {/* Error */}
        {!loading && errorMessage && (
          <div className="mt-10 border border-red-300 bg-red-50 p-5 text-sm text-red-700">
            {errorMessage}

            <button
              onClick={loadOrders}
              className="ml-3 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Dashboard content */}
        {!loading && !errorMessage && (
          <>
            {/* Summary cards */}
            <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              <div className="border border-[#e9e2d7] bg-white p-6">
                <p className="text-xs tracking-widest text-[#796f64]">
                  TOTAL ORDERS
                </p>
                <h2 className="mt-4 font-serif text-4xl">
                  {orders.length}
                </h2>
              </div>

              <div className="border border-[#e9e2d7] bg-white p-6">
                <p className="text-xs tracking-widest text-[#796f64]">
                  PENDING PAYMENTS
                </p>
                <h2 className="mt-4 font-serif text-4xl">
                  {pendingPayments}
                </h2>
              </div>

              <div className="border border-[#e9e2d7] bg-white p-6">
                <p className="text-xs tracking-widest text-[#796f64]">
                  VERIFIED PAYMENTS
                </p>
                <h2 className="mt-4 font-serif text-4xl">
                  {verifiedPayments}
                </h2>
              </div>

              <div className="border border-[#e9e2d7] bg-white p-6">
                <p className="text-xs tracking-widest text-[#796f64]">
                  VERIFIED SALES
                </p>
                <h2 className="mt-4 font-serif text-2xl">
                  {formatPrice(totalSales)}
                </h2>
              </div>

            </section>

            {/* Customer orders table */}
            <section className="mt-12">
              <div className="mb-6">
                <h2 className="font-serif text-3xl">
                  Customer Orders
                </h2>

                <p className="mt-2 text-sm text-[#796f64]">
                  View purchase requests, verify payments and manage orders.
                </p>
              </div>

              <div className="overflow-x-auto border border-[#e9e2d7] bg-white">
                <table className="w-full min-w-[900px] text-left text-sm">

                  <thead className="bg-[#f3eee6] text-xs tracking-widest">
                    <tr>
                      <th className="p-5">ORDER</th>
                      <th className="p-5">CUSTOMER</th>
                      <th className="p-5">DATE</th>
                      <th className="p-5">TOTAL</th>
                      <th className="p-5">PAYMENT</th>
                      <th className="p-5">ORDER STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-t border-[#eee7dc]"
                      >

                        <td className="p-5 font-medium">
                          {order.order_number}
                        </td>

                        <td className="p-5">
                          <p>{order.customer_name}</p>
                          <p className="mt-1 text-xs text-[#796f64]">
                            {order.email}
                          </p>
                        </td>

                        <td className="p-5 whitespace-nowrap">
                          {formatDate(order.created_at)}
                        </td>

                        <td className="p-5 whitespace-nowrap">
                          {formatPrice(order.total)}
                        </td>

                        {/* Payment verification */}
                        <td className="p-5">
                          <div className="flex flex-col items-start gap-2">
                            <span className="inline-block bg-[#f3eee6] px-3 py-2 text-xs">
                              {order.payment_status}
                            </span>

                            {order.payment_status.toLowerCase() === "pending" && (
                              <button
                                onClick={() => verifyPayment(order.id)}
                                className="bg-[#30271f] px-3 py-2 text-xs tracking-wider text-white hover:bg-[#a88b5b]"
                              >
                                VERIFY PAYMENT
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Order status management */}
                        <td className="p-5">
                          <div className="flex flex-col items-start gap-2">

                            <span className="inline-block bg-[#f3eee6] px-3 py-2 text-xs">
                              {order.order_status}
                            </span>

                            {order.payment_status.toLowerCase() === "verified" &&
                              order.order_status !== "Delivered" && (
                                <select
                                  defaultValue=""
                                  onChange={(event) => {
                                    const newStatus = event.target.value;

                                    if (newStatus) {
                                      updateOrderStatus(order.id, newStatus);
                                    }

                                    event.target.value = "";
                                  }}
                                  className="border border-[#c9b99e] bg-white px-2 py-2 text-xs"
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
                          className="p-12 text-center text-[#796f64]"
                        >
                          No customer orders have been received yet.
                        </td>
                      </tr>
                    )}

                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

      </div>
    </main>
  );
}
