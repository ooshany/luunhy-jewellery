
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

type OrderConfirmation = {
  order_number: string;
  total: number;
};

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successOrder, setSuccessOrder] =
    useState<OrderConfirmation | null>(null);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const handlePlaceOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const orderData = {
      customer_name: String(formData.get("customer_name") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      delivery_address: String(formData.get("delivery_address") || ""),
      city: String(formData.get("city") || ""),
      postal_code: String(formData.get("postal_code") || ""),
      payment_method: String(formData.get("payment_method") || "COD"),
      items: cartItems.map((item) => ({
        id: item.id,
        quantity: item.quantity,
      })),
    };

    try {
      setLoading(true);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to place your order."
        );
      }

      setSuccessOrder({
        order_number: result.order.order_number,
        total: Number(result.order.total),
      });

      clearCart();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Successful order confirmation
  if (successOrder) {
    return (
      <main className="min-h-screen bg-[#fcfaf6] px-6 py-24 text-center text-[#30271f]">
        <div className="mx-auto max-w-xl">
          <div className="mb-6 text-5xl text-[#a88b5b]">✓</div>

          <h1 className="font-serif text-4xl">
            Thank You for Your Order!
          </h1>

          <p className="mt-5 text-sm leading-7 text-[#796f64]">
            Your order has been successfully placed with Luunhy Jewellery.
          </p>

          <div className="mt-8 bg-[#f3eee6] p-8">
            <p className="text-xs tracking-widest text-[#a88b5b]">
              ORDER NUMBER
            </p>

            <p className="mt-3 text-xl font-semibold">
              {successOrder.order_number}
            </p>

            <p className="mt-5 text-sm">
              Order Total: LKR{" "}
              {successOrder.total.toLocaleString("en-LK")}
            </p>
          </div>

          <Link
            href="/"
            className="mt-8 inline-block bg-[#30271f] px-10 py-4 text-xs tracking-widest text-white hover:bg-[#a88b5b]"
          >
            CONTINUE SHOPPING
          </Link>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-[#fcfaf6] px-6 py-24 text-center">
        <h1 className="font-serif text-3xl">Your cart is empty</h1>
        <Link
          href="/#shop"
          className="mt-8 inline-block bg-[#30271f] px-8 py-4 text-xs tracking-widest text-white"
        >
          EXPLORE COLLECTION
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fcfaf6] px-6 py-16 text-[#30271f] md:px-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/cart"
          className="text-xs tracking-widest text-[#a88b5b] hover:underline"
        >
          ← BACK TO SHOPPING BAG
        </Link>

        <h1 className="mt-8 font-serif text-4xl">Checkout</h1>
        <p className="mt-3 text-sm text-[#796f64]">
          Complete your delivery and payment details.
        </p>

        <div className="mt-12 grid gap-12 lg:grid-cols-3">
          <form
            onSubmit={handlePlaceOrder}
            className="space-y-8 lg:col-span-2"
          >
            <section>
              <h2 className="mb-6 font-serif text-2xl">
                Contact Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm">
                  Full Name *
                  <input
                    required
                    name="customer_name"
                    type="text"
                    className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                    placeholder="Your full name"
                  />
                </label>

                <label className="text-sm">
                  Email Address *
                  <input
                    required
                    name="email"
                    type="email"
                    className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                    placeholder="your@email.com"
                  />
                </label>

                <label className="text-sm sm:col-span-2">
                  Phone Number *
                  <input
                    required
                    name="phone"
                    type="tel"
                    className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                    placeholder="07XXXXXXXX"
                  />
                </label>
              </div>
            </section>

            <section>
              <h2 className="mb-6 font-serif text-2xl">
                Delivery Address
              </h2>

              <div className="space-y-5">
                <label className="block text-sm">
                  Street Address *
                  <textarea
                    required
                    name="delivery_address"
                    rows={3}
                    className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                    placeholder="House number, street and area"
                  />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="text-sm">
                    City *
                    <input
                      required
                      name="city"
                      type="text"
                      className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                      placeholder="City"
                    />
                  </label>

                  <label className="text-sm">
                    Postal Code
                    <input
                      name="postal_code"
                      type="text"
                      className="mt-2 w-full border border-[#d9cfbd] bg-transparent p-3 outline-none focus:border-[#a88b5b]"
                      placeholder="Postal code"
                    />
                  </label>
                </div>
              </div>
            </section>

            <section>
              <h2 className="mb-6 font-serif text-2xl">
                Payment Method
              </h2>

              <div className="space-y-4">
                <label className="flex items-center gap-3 border border-[#d9cfbd] p-4 text-sm">
                  <input
                    type="radio"
                    name="payment_method"
                    value="COD"
                    defaultChecked
                  />
                  Cash on Delivery
                </label>

                <label className="flex items-center gap-3 border border-[#d9cfbd] p-4 text-sm">
                  <input
                    type="radio"
                    name="payment_method"
                    value="Card"
                  />
                  Card Payment
                </label>
              </div>
            </section>

            {errorMessage && (
              <div className="border border-red-300 bg-red-50 p-4 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#30271f] px-8 py-4 text-xs tracking-widest text-white transition hover:bg-[#a88b5b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "PLACING YOUR ORDER..." : "PLACE ORDER"}
            </button>
          </form>

          <aside className="h-fit bg-[#f3eee6] p-7">
            <h2 className="font-serif text-2xl">Your Order</h2>

            <div className="mt-6 space-y-5">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="whitespace-nowrap">
                    LKR {(item.price * item.quantity).toLocaleString("en-LK")}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-[#d9cfbd] pt-5">
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              <p className="mt-2 text-xs text-[#796f64]">
                Delivery charges are not included.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
