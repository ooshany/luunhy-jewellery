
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
    <main className="min-h-screen bg-[#260b13] px-5 py-12 text-white md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">

        {/* Back navigation */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-[#d6a0a5] transition hover:text-white"
        >
          <span>←</span>
          CONTINUE SHOPPING
        </Link>

        {/* Page heading */}
        <div className="mt-10 border-b border-[#70404b] pb-8">
          <p className="mb-3 text-xs font-medium tracking-[0.4em] text-[#d6a0a5]">
            LUUNHY JEWELLERY
          </p>

          <h1 className="text-4xl font-light tracking-wide md:text-5xl">
            Your Shopping Bag
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#c8b3b7]">
            Review your selected Luunhy pieces before completing your purchase.
          </p>
        </div>

        {cartItems.length === 0 ? (
          /* Empty shopping bag */
          <div className="my-16 rounded-3xl border border-[#70404b] bg-[#32131d] px-6 py-20 text-center md:py-28">
            <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-[#70404b] text-2xl text-[#d6a0a5]">
              ♡
            </div>

            <h2 className="text-2xl font-light md:text-3xl">
              Your bag is currently empty
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#c8b3b7]">
              Discover something beautiful from our collection and find a piece that speaks to you.
            </p>

            <Link
              href="/#shop"
              className="mt-9 inline-flex items-center justify-center gap-3 rounded-full border border-[#a9475b] bg-[#a9475b] px-9 py-4 text-xs font-semibold tracking-[0.18em] text-white transition duration-300 hover:-translate-y-1 hover:border-[#c16a7b] hover:bg-[#c16a7b]"
            >
              EXPLORE COLLECTION
              <span className="text-base">↗</span>
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-10 lg:grid-cols-3">

            {/* Shopping bag items */}
            <div className="space-y-6 lg:col-span-2">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 rounded-3xl border border-[#70404b] bg-[#32131d] p-5 transition duration-300 hover:border-[#a9475b] sm:flex-row sm:items-center md:p-6"
                >
                  {/* Product image */}
                  <div className="h-40 w-full shrink-0 overflow-hidden rounded-2xl bg-[#260b13] sm:h-36 sm:w-36">
                    <img
                      src={
                        item.image ||
                        "https://placehold.co/300x300?text=Jewellery"
                      }
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </div>

                  {/* Product information */}
                  <div className="flex flex-1 flex-col justify-between gap-5">
                    <div>
                      <h2 className="text-xl font-medium tracking-wide">
                        {item.name}
                      </h2>

                      <p className="mt-2 text-sm text-[#d6a0a5]">
                        LKR {item.price.toLocaleString("en-LK")}
                      </p>
                    </div>

                    {/* Quantity and remove controls */}
                    <div className="flex flex-wrap items-center gap-4">

                      <div className="flex items-center rounded-full border border-[#70404b] bg-[#260b13] p-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity - 1
                            )
                          }
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-white transition hover:bg-[#a9475b] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          −
                        </button>

                        <span className="min-w-9 text-center text-sm">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity + 1
                            )
                          }
                          aria-label={`Increase ${item.name} quantity`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-white transition hover:bg-[#a9475b]"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="rounded-full border border-[#70404b] px-5 py-2.5 text-[10px] font-semibold tracking-[0.15em] text-[#d6a0a5] transition hover:border-[#a9475b] hover:bg-[#a9475b] hover:text-white"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>

                  {/* Item total */}
                  <div className="border-t border-[#70404b] pt-4 sm:border-0 sm:pt-0 sm:text-right">
                    <p className="text-xs text-[#b99da2]">
                      ITEM TOTAL
                    </p>

                    <p className="mt-1 text-base font-semibold text-white">
                      LKR{" "}
                      {(item.price * item.quantity).toLocaleString("en-LK")}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order summary */}
            <aside className="h-fit rounded-3xl border border-[#70404b] bg-[#32131d] p-6 md:p-8 lg:sticky lg:top-8">

              <p className="text-xs font-medium tracking-[0.3em] text-[#d6a0a5]">
                YOUR PURCHASE
              </p>

              <h2 className="mt-3 text-2xl font-light tracking-wide">
                Order Summary
              </h2>

              <div className="my-7 h-px bg-[#70404b]" />

              {/* Subtotal */}
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#c8b3b7]">
                  Subtotal
                </span>

                <span className="font-medium text-white">
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              {/* Delivery */}
              <div className="mt-5 flex justify-between gap-3 text-sm">
                <span className="text-[#c8b3b7]">
                  Delivery
                </span>

                <span className="text-right text-[#d6a0a5]">
                  Calculated at checkout
                </span>
              </div>

              <div className="my-7 h-px bg-[#70404b]" />

              {/* Total */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xl font-light">
                  Total
                </span>

                <span className="text-xl font-semibold text-[#e8b7bd]">
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              <p className="mt-5 text-xs leading-6 text-[#b99da2]">
                Delivery charges are not included. Final delivery charges will be confirmed separately.
              </p>

              {/* Checkout button */}
              <Link
                href="/checkout"
                className="mt-8 flex w-full items-center justify-center gap-3 rounded-full border border-[#a9475b] bg-[#a9475b] px-6 py-4 text-center text-xs font-semibold tracking-[0.15em] text-white transition duration-300 hover:-translate-y-1 hover:border-[#c16a7b] hover:bg-[#c16a7b]"
              >
                PROCEED TO CHECKOUT
                <span className="text-base">↗</span>
              </Link>

              {/* Continue shopping */}
              <Link
                href="/#shop"
                className="mt-4 flex w-full items-center justify-center rounded-full border border-[#70404b] px-6 py-4 text-xs font-medium tracking-[0.15em] text-[#d6a0a5] transition hover:border-[#d6a0a5] hover:text-white"
              >
                CONTINUE SHOPPING
              </Link>

              {/* Brand footer */}
              <div className="mt-8 border-t border-[#70404b] pt-6">
                <p className="text-center text-xs tracking-[0.2em] text-[#d6a0a5]">
                  LUUNHY JEWELLERY
                </p>

                <p className="mt-2 text-center text-sm font-light italic text-[#c8b3b7]">
                  Elegance in every detail.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
