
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
        setErrorMessage(error.message);
      } else {
        setOrders(data || []);
      }

      setLoading(false);
    };

    loadOrders();
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fcfaf6] text-[#30271f]">
        Loading your orders...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fcfaf6] px-6 py-12 text-[#30271f]">
      <div className="mx-auto max-w-5xl">
        <Link href="/account" className="text-sm tracking-widest text-[#92784e]">
          ← MY ACCOUNT
        </Link>

        <h1 className="mt-8 font-serif text-4xl">My Orders</h1>
        <p className="mt-3 text-sm text-[#766e63]">
          View your purchases, payment confirmation and order status.
        </p>

        {errorMessage ? (
          <p className="mt-8 text-red-700">
            Unable to load your orders: {errorMessage}
          </p>
        ) : orders.length === 0 ? (
          <div className="mt-10 border border-[#e2d8c9] bg-white p-8">
            <h2 className="font-serif text-2xl">No orders yet</h2>
            <p className="mt-3 text-sm text-[#766e63]">
              Your purchases will appear here once you place an order.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block text-sm tracking-widest text-[#92784e]"
            >
              EXPLORE COLLECTION →
            </Link>
          </div>
        ) : (
          <div className="mt-10 space-y-5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-[#e2d8c9] bg-white p-6"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <p className="text-xs tracking-widest text-[#92784e]">
                      ORDER NUMBER
                    </p>
                    <h2 className="mt-2 font-serif text-xl">
                      {order.order_number}
                    </h2>
                    <p className="mt-2 text-sm text-[#766e63]">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#766e63]">TOTAL</p>
                    <p className="mt-2 text-lg">
                      LKR {Number(order.total).toLocaleString("en-LK")}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-[#eee7dc] pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#766e63]">PAYMENT STATUS</p>
                    <p className="mt-2">{order.payment_status}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#766e63]">ORDER STATUS</p>
                    <p className="mt-2">{order.order_status}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

