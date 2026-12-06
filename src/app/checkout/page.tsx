
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

export default function CheckoutPage() {
  const { cartItems, buyNowItem, clearCart } = useCart();

  // BUY NOW checks out only the selected product.
  const checkoutItems = buyNowItem ? [buyNowItem] : cartItems;

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const subtotal = checkoutItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const inputClass =
    "mt-2 w-full rounded-2xl border border-[#70404b] bg-[#32131d] px-5 py-4 text-sm text-white placeholder:text-[#b99da2] outline-none transition focus:border-[#d47788] focus:ring-1 focus:ring-[#d47788]";

  const labelClass = "block text-sm font-medium text-[#f3e8e9]";

  const handlePlaceOrder = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setErrorMessage("");

    if (checkoutItems.length === 0) {
      setErrorMessage("Your shopping bag is empty.");
      return;
    }

    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

    if (!whatsappNumber) {
      setErrorMessage("WhatsApp number is not configured.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const whatsappTab = window.open("about:blank", "_blank");

    if (!whatsappTab) {
      setErrorMessage("Please allow pop-ups to continue to WhatsApp.");
      return;
    }

    const orderData = {
      customer_name: String(formData.get("customer_name") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      delivery_address: String(formData.get("delivery_address") || ""),
      city: String(formData.get("city") || ""),
      postal_code: String(formData.get("postal_code") || ""),
      items: checkoutItems.map((item) => ({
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

      if (!response.ok || !result.order?.success) {
        throw new Error(
          result.error || "Unable to submit your purchase request."
        );
      }

      const order = result.order;

      const whatsappMessage = `
Hello Luunhy Jewellery!

I would like to complete my purchase.

Order Number: ${order.order_number}
Customer Name: ${orderData.customer_name}
Phone: ${orderData.phone}

Delivery Address:
${orderData.delivery_address}, ${orderData.city}
${orderData.postal_code}

Ordered Items:
${checkoutItems
  .map((item) => `${item.name} x ${item.quantity}`)
  .join("\n")}

Total: LKR ${Number(order.total).toLocaleString("en-LK")}

Please share your bank account details so I can make the payment.

Thank you!
      `.trim();

      const cleanNumber = whatsappNumber.replace(/\D/g, "");

      const whatsappURL = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
        whatsappMessage
      )}`;

      clearCart();

      whatsappTab.location.href = whatsappURL;
      window.location.href = "/";
    } catch (error) {
      whatsappTab.close();

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#260b13] px-5 py-12 font-[var(--font-manrope)] text-white sm:px-8 md:px-12 md:py-16">
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <Link
          href={buyNowItem ? `/products/${buyNowItem.id}` : "/cart"}
          className="inline-flex items-center gap-3 rounded-full border border-[#70404b] px-5 py-3 text-[10px] tracking-[0.18em] text-[#d6a0a5] transition hover:border-[#d47788] hover:bg-[#32131d] hover:text-white"
        >
          ← BACK TO {buyNowItem ? "PRODUCT" : "SHOPPING BAG"}
        </Link>

        {/* Page heading */}
        <div className="mt-10 border-b border-[#70404b] pb-9">
          <p className="mb-4 text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
            LUUNHY JEWELLERY
          </p>

          <h1 className="text-4xl font-light tracking-tight sm:text-5xl md:text-6xl">
            Checkout
          </h1>

          <p className="mt-5 max-w-xl text-sm font-light leading-7 text-[#c8b3b7]">
            Complete your details to submit your purchase request.
            Continue to WhatsApp for bank transfer information.
          </p>
        </div>

        {/* Empty cart OR checkout content */}
        {checkoutItems.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-[#70404b] bg-[#32131d] px-6 py-20 text-center">
            <p className="text-3xl font-light">
              Your shopping bag is empty.
            </p>

            <p className="mt-4 text-sm text-[#c8b3b7]">
              Discover something beautiful from our collection.
            </p>

            <Link
              href="/#shop"
              className="mt-9 inline-flex items-center justify-center gap-3 rounded-full bg-[#a9475b] px-9 py-4 text-[10px] font-semibold tracking-[0.18em] transition hover:bg-[#c16a7b]"
            >
              EXPLORE COLLECTION <span>↗</span>
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid items-start gap-10 lg:grid-cols-3 lg:gap-12">

            {/* Checkout form */}
            <form
              onSubmit={handlePlaceOrder}
              className="space-y-8 lg:col-span-2"
            >

              {/* Contact information */}
              <section className="rounded-3xl border border-[#70404b] bg-[#32131d]/70 p-6 sm:p-8">
                <div className="mb-8 flex items-center gap-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#a9475b]/20 text-xs text-[#e8b7bd]">
                    01
                  </span>

                  <div>
                    <p className="text-[9px] tracking-[0.25em] text-[#d47788]">
                      YOUR DETAILS
                    </p>
                    <h2 className="mt-1 text-2xl font-light tracking-wide">
                      Contact Information
                    </h2>
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <label className={labelClass}>
                    Full Name *
                    <input
                      required
                      name="customer_name"
                      type="text"
                      autoComplete="name"
                      className={inputClass}
                      placeholder="Your full name"
                    />
                  </label>

                  <label className={labelClass}>
                    Email Address *
                    <input
                      required
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={inputClass}
                      placeholder="your@email.com"
                    />
                  </label>

                  <label className={`${labelClass} sm:col-span-2`}>
                    Phone Number *
                    <input
                      required
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      className={inputClass}
                      placeholder="07XXXXXXXX"
                    />
                  </label>
                </div>
              </section>

              {/* Delivery address */}
              <section className="rounded-3xl border border-[#70404b] bg-[#32131d]/70 p-6 sm:p-8">
                <div className="mb-8 flex items-center gap-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#a9475b]/20 text-xs text-[#e8b7bd]">
                    02
                  </span>

                  <div>
                    <p className="text-[9px] tracking-[0.25em] text-[#d47788]">
                      WHERE TO DELIVER
                    </p>
                    <h2 className="mt-1 text-2xl font-light tracking-wide">
                      Delivery Address
                    </h2>
                  </div>
                </div>

                <div className="space-y-6">
                  <label className={labelClass}>
                    Street Address *
                    <textarea
                      required
                      name="delivery_address"
                      rows={3}
                      autoComplete="street-address"
                      className={inputClass}
                      placeholder="House number, street and area"
                    />
                  </label>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <label className={labelClass}>
                      City *
                      <input
                        required
                        name="city"
                        type="text"
                        autoComplete="address-level2"
                        className={inputClass}
                        placeholder="City"
                      />
                    </label>

                    <label className={labelClass}>
                      Postal Code
                      <input
                        name="postal_code"
                        type="text"
                        autoComplete="postal-code"
                        className={inputClass}
                        placeholder="Postal code"
                      />
                    </label>
                  </div>
                </div>
              </section>

              {/* Payment information */}
              <section className="rounded-3xl border border-[#70404b] bg-[#32131d]/70 p-6 sm:p-8">
                <div className="mb-8 flex items-center gap-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#a9475b]/20 text-xs text-[#e8b7bd]">
                    03
                  </span>

                  <div>
                    <p className="text-[9px] tracking-[0.25em] text-[#d47788]">
                      SECURE PURCHASE PROCESS
                    </p>
                    <h2 className="mt-1 text-2xl font-light tracking-wide">
                      Payment Process
                    </h2>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#70404b] bg-[#260b13] p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#a9475b]/20 text-[#e8b7bd]">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3 10h18M7 15h4" />
                      </svg>
                    </div>

                    <div>
                      <p className="text-sm font-medium">
                        Bank Transfer via WhatsApp
                      </p>
                      <p className="mt-1 text-xs text-[#b99da2]">
                        Manual payment verification
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4 text-sm font-light leading-7 text-[#c8b3b7]">
                    <p>
                      After submitting your purchase request, you will
                      be redirected to our WhatsApp account.
                    </p>

                    <p>
                      We will share our bank account details. You can
                      then make the bank transfer and send us your
                      payment receipt through WhatsApp.
                    </p>
                  </div>

                  <div className="mt-6 rounded-2xl border border-[#a9475b]/40 bg-[#a9475b]/10 p-4">
                    <p className="text-sm font-medium leading-6 text-[#e8b7bd]">
                      Your order will be processed only after your
                      payment has been verified.
                    </p>
                  </div>
                </div>
              </section>

              {/* Error message */}
              {errorMessage && (
                <div className="rounded-2xl border border-red-400/40 bg-red-950/40 p-5 text-sm text-red-200">
                  {errorMessage}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#a9475b] px-8 py-5 text-[10px] font-semibold tracking-[0.2em] text-white shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:bg-[#c16a7b] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  "REDIRECTING TO WHATSAPP..."
                ) : (
                  <>
                    SUBMIT PURCHASE REQUEST
                    <span className="text-lg">↗</span>
                  </>
                )}
              </button>

              <p className="px-4 text-center text-xs leading-6 text-[#b99da2]">
                By submitting, you agree to contact us through WhatsApp
                to complete your bank transfer.
              </p>
            </form>

            {/* Order summary */}
            <aside className="h-fit rounded-3xl border border-[#70404b] bg-[#32131d] p-6 sm:p-8 lg:sticky lg:top-8">
              <p className="text-[10px] font-semibold tracking-[0.3em] text-[#d6a0a5]">
                YOUR PURCHASE
              </p>

              <h2 className="mt-3 text-2xl font-light tracking-wide">
                {buyNowItem ? "Selected Product" : "Order Summary"}
              </h2>

              <div className="my-7 h-px bg-[#70404b]" />

              {/* Selected product image and details */}
              <div className="space-y-7">
                {checkoutItems.map((item) => (
                  <div key={item.id}>
                    <div className="group relative overflow-hidden rounded-2xl border border-[#70404b] bg-[#260b13]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex aspect-square items-center justify-center text-sm text-[#b99da2]">
                          Product image unavailable
                        </div>
                      )}

                      <div className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-[#260b13]/80 px-4 py-2 text-[9px] tracking-widest text-white backdrop-blur-sm">
                        LUUNHY JEWELLERY
                      </div>
                    </div>

                    <div className="mt-5 flex justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium leading-6 text-white">
                          {item.name}
                        </p>
                        <p className="mt-2 text-xs text-[#b99da2]">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-sm font-medium text-[#e8b7bd]">
                        LKR{" "}
                        {(item.price * item.quantity).toLocaleString("en-LK")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="my-7 h-px bg-[#70404b]" />

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-[#c8b3b7]">Subtotal</span>
                <span className="font-medium text-white">
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              <div className="mt-5 flex justify-between gap-3 text-sm">
                <span className="text-[#c8b3b7]">Delivery</span>
                <span className="text-right text-[#d6a0a5]">
                  Not included
                </span>
              </div>

              <div className="my-7 h-px bg-[#70404b]" />

              <div className="flex items-center justify-between gap-3">
                <span className="text-xl font-light">Total</span>
                <span className="text-xl font-medium text-[#e8b7bd]">
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              <p className="mt-5 text-xs leading-6 text-[#b99da2]">
                Final delivery charges will be confirmed separately.
              </p>

              <div className="mt-8 border-t border-[#70404b] pt-6">
                <p className="text-center text-[10px] tracking-[0.25em] text-[#d6a0a5]">
                  LUUNHY JEWELLERY
                </p>
                <p className="mt-3 text-center text-sm font-light italic text-[#c8b3b7]">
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
