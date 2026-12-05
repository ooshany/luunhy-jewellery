
"use client";

import Link from "next/link";
import { useCart } from "../../context/CartContext";

export default function CartPage() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <main className="min-h-screen bg-[#fcfaf6] px-6 py-16 text-[#30271f] md:px-16">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/"
          className="text-xs tracking-widest text-[#a88b5b] hover:underline"
        >
          ← CONTINUE SHOPPING
        </Link>

        <h1 className="mt-8 font-serif text-4xl">
          Your Shopping Bag
        </h1>

        <p className="mt-3 text-sm text-[#796f64]">
          Review your selected Luunhy pieces.
        </p>

        {cartItems.length === 0 ? (
          <div className="py-24 text-center">
            <h2 className="font-serif text-2xl">
              Your bag is currently empty
            </h2>

            <p className="mt-4 text-sm text-[#796f64]">
              Discover something beautiful from our collection.
            </p>

            <Link
              href="/#shop"
              className="mt-8 inline-block bg-[#30271f] px-8 py-4 text-xs tracking-widest text-white hover:bg-[#a88b5b]"
            >
              EXPLORE COLLECTION
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-3">

            <div className="space-y-6 lg:col-span-2">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 border-b border-[#e4dbce] pb-6 sm:flex-row"
                >
                  <img
                    src={item.image || "https://placehold.co/300x300?text=Jewellery"}
                    alt={item.name}
                    className="h-36 w-36 object-cover"
                  />

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <h2 className="font-serif text-xl">
                        {item.name}
                      </h2>

                      <p className="mt-2 text-sm text-[#a88b5b]">
                        LKR {item.price.toLocaleString("en-LK")}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <div className="flex items-center border border-[#d9cfbd]">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="px-3 py-2 disabled:opacity-30"
                        >
                          −
                        </button>

                        <span className="px-3 text-sm">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="px-3 py-2"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-xs tracking-widest text-red-700 hover:underline"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>

                  <p className="font-medium">
                    LKR {(item.price * item.quantity).toLocaleString("en-LK")}
                  </p>
                </div>
              ))}
            </div>

            <aside className="h-fit bg-[#f3eee6] p-7">
              <h2 className="font-serif text-2xl">
                Order Summary
              </h2>

              <div className="mt-7 flex justify-between text-sm">
                <span>Subtotal</span>
                <span>
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              <div className="mt-4 flex justify-between text-sm">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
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

              <Link
                href="/checkout"
                className="mt-8 block w-full bg-[#30271f] px-6 py-4 text-center text-xs tracking-widest text-white hover:bg-[#a88b5b]"
                >
                PROCEED TO CHECKOUT
                </Link>
            </aside>

          </div>
        )}
      </div>
    </main>
  );
}
