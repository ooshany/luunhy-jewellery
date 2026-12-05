
"use client";

import Link from "next/link";
import { useCart } from "../../context/CartContext";

export default function CheckoutPage() {
  const { cartItems } = useCart();

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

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
          <form className="space-y-8 lg:col-span-2">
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

            <p className="text-xs leading-6 text-[#796f64]">
              Your order will be submitted after the secure order
              placement process is connected.
            </p>

            <button
              type="button"
              disabled
              className="w-full bg-[#30271f] px-8 py-4 text-xs tracking-widest text-white opacity-60"
            >
              PLACE ORDER – COMING NEXT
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
