
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

export default function CheckoutPage() {
  const { cartItems, buyNowItem, clearCart } = useCart();

  // BUY NOW takes priority over the normal shopping cart.
  const checkoutItems = buyNowItem ? [buyNowItem] : cartItems;

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const subtotal = checkoutItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const inputClass =
    "mt-2 w-full border border-[#70404b] bg-[#32131d] px-4 py-3.5 text-sm text-white placeholder:text-[#b99da2] outline-none transition focus:border-[#d6a0a5] focus:ring-1 focus:ring-[#d6a0a5]";

  const labelClass =
    "block text-sm font-medium text-[#f3e8e9]";

  const handlePlaceOrder = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setErrorMessage("");

    if (checkoutItems.length === 0) {
      setErrorMessage("Your shopping bag is empty.");
      return;
    }

    const whatsappNumber =
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

    if (!whatsappNumber) {
      setErrorMessage("WhatsApp number is not configured.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const whatsappTab = window.open("about:blank", "_blank");

    if (!whatsappTab) {
      setErrorMessage(
        "Please allow pop-ups to continue to WhatsApp."
      );
      return;
    }

    const orderData = {
      customer_name: String(
        formData.get("customer_name") || ""
      ),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      delivery_address: String(
        formData.get("delivery_address") || ""
      ),
      city: String(formData.get("city") || ""),
      postal_code: String(
        formData.get("postal_code") || ""
      ),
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
          result.error ||
            "Unable to submit your purchase request."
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

      // Clear the cart after successfully creating the purchase request.
      clearCart();

      // Open WhatsApp in a new tab.
      whatsappTab.location.href = whatsappURL;

      // Return the original Luunhy tab to the homepage.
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
    <main className="min-h-screen bg-[#260b13] px-5 py-12 font-sans text-white md:px-10 md:py-16">
      <div className="mx-auto max-w-6xl">

        {/* Back navigation */}
        <Link
          href={buyNowItem ? `/products/${buyNowItem.id}` : "/cart"}
          className="inline-flex items-center gap-2 text-xs tracking-[0.2em] text-[#d6a0a5] transition hover:text-white"
        >
          <span>←</span>
          BACK TO {buyNowItem ? "PRODUCT" : "SHOPPING BAG"}
        </Link>

        {/* Page heading */}
        <div className="mt-10 border-b border-[#70404b] pb-8">
          <p className="mb-3 text-xs font-medium tracking-[0.4em] text-[#d6a0a5]">
            LUUNHY JEWELLERY
          </p>

          <h1 className="text-4xl font-light tracking-wide md:text-5xl">
            Checkout
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#c8b3b7]">
            Complete your details to submit your purchase request.
            Continue to WhatsApp for bank transfer information.
          </p>
        </div>

        {checkoutItems.length === 0 ? (
          <div className="mt-12 border border-[#70404b] bg-[#32131d] p-10 text-center">
            <p className="text-2xl font-light">
              Your shopping bag is empty.
            </p>

            <Link
              href="/#shop"
              className="mt-7 inline-block bg-[#a9475b] px-8 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#c16a7b]"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-3">

            {/* Checkout form */}
            <form
              onSubmit={handlePlaceOrder}
              className="space-y-10 lg:col-span-2"
            >
              {/* Contact information */}
              <section>
                <div className="mb-6 flex items-center gap-4">
                  <span className="text-sm text-[#d6a0a5]">
                    01
                  </span>

                  <h2 className="text-2xl font-light tracking-wide">
                    Contact Information
                  </h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={labelClass}>
                    Full Name *
                    <input
                      required
                      name="customer_name"
                      type="text"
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
                      className={inputClass}
                      placeholder="your@email.com"
                    />
                  </label>

                  <label
                    className={`${labelClass} sm:col-span-2`}
                  >
                    Phone Number *
                    <input
                      required
                      name="phone"
                      type="tel"
                      className={inputClass}
                      placeholder="07XXXXXXXX"
                    />
                  </label>
                </div>
              </section>

              {/* Delivery address */}
              <section>
                <div className="mb-6 flex items-center gap-4">
                  <span className="text-sm text-[#d6a0a5]">
                    02
                  </span>

                  <h2 className="text-2xl font-light tracking-wide">
                    Delivery Address
                  </h2>
                </div>

                <div className="space-y-5">
                  <label className={labelClass}>
                    Street Address *
                    <textarea
                      required
                      name="delivery_address"
                      rows={3}
                      className={inputClass}
                      placeholder="House number, street and area"
                    />
                  </label>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className={labelClass}>
                      City *
                      <input
                        required
                        name="city"
                        type="text"
                        className={inputClass}
                        placeholder="City"
                      />
                    </label>

                    <label className={labelClass}>
                      Postal Code
                      <input
                        name="postal_code"
                        type="text"
                        className={inputClass}
                        placeholder="Postal code"
                      />
                    </label>
                  </div>
                </div>
              </section>

              {/* Payment information */}
              <section>
                <div className="mb-6 flex items-center gap-4">
                  <span className="text-sm text-[#d6a0a5]">
                    03
                  </span>

                  <h2 className="text-2xl font-light tracking-wide">
                    Payment Process
                  </h2>
                </div>

                <div className="border border-[#70404b] bg-[#32131d] p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#a9475b]/20 text-[#e8b7bd]">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <rect
                          x="3"
                          y="5"
                          width="18"
                          height="14"
                          rx="2"
                        />
                        <path d="M3 10h18M7 15h4" />
                      </svg>
                    </span>

                    <div>
                      <p className="font-medium">
                        Bank Transfer via WhatsApp
                      </p>

                      <p className="mt-1 text-xs text-[#c8b3b7]">
                        Manual payment verification
                      </p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-7 text-[#c8b3b7]">
                    After submitting your purchase request, you will
                    be redirected to our WhatsApp account. We will
                    share our bank account details. You can then make
                    the bank transfer and send us your payment receipt.
                  </p>

                  <div className="mt-5 border-l-2 border-[#a9475b] pl-4">
                    <p className="text-sm font-medium text-white">
                      Your order will be confirmed after payment
                      verification.
                    </p>
                  </div>
                </div>
              </section>

              {/* Error message */}
              {errorMessage && (
                <div className="border border-red-400/50 bg-red-950/40 p-4 text-sm text-red-200">
                  {errorMessage}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 bg-[#a9475b] px-8 py-5 text-xs font-semibold tracking-[0.2em] text-white transition hover:bg-[#c16a7b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  "REDIRECTING TO WHATSAPP..."
                ) : (
                  <>
                    <span className="text-lg">☏</span>
                    SUBMIT REQUEST VIA WHATSAPP
                  </>
                )}
              </button>

              <p className="text-center text-xs leading-6 text-[#b99da2]">
                By submitting, you agree to contact us through WhatsApp
                to complete your bank transfer.
              </p>
            </form>

            {/* Order summary */}
            <aside className="h-fit border border-[#70404b] bg-[#32131d] p-6 md:p-8 lg:sticky lg:top-8">

              <p className="text-xs font-medium tracking-[0.3em] text-[#d6a0a5]">
                YOUR PURCHASE
              </p>

              <h2 className="mt-3 text-2xl font-light tracking-wide">
                {buyNowItem ? "Selected Product" : "Order Summary"}
              </h2>

              <div className="my-7 h-px bg-[#70404b]" />

              {/* Product images and details */}
              <div className="space-y-7">
                {checkoutItems.map((item) => (
                  <div key={item.id} className="space-y-4">

                    {item.image ? (
                      <div className="group overflow-hidden bg-[#260b13]">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-64 w-full object-cover object-center transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex h-64 w-full items-center justify-center border border-[#70404b] bg-[#260b13] text-sm text-[#b99da2]">
                        Product image unavailable
                      </div>
                    )}

                    <div className="flex justify-between gap-4 text-sm">
                      <span className="leading-6 text-[#e8dadd]">
                        {item.name} × {item.quantity}
                      </span>

                      <span className="whitespace-nowrap font-medium text-white">
                        LKR{" "}
                        {(item.price * item.quantity).toLocaleString(
                          "en-LK"
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="my-7 h-px bg-[#70404b]" />

              {/* Subtotal */}
              <div className="flex justify-between text-sm">
                <span className="text-[#c8b3b7]">
                  Subtotal
                </span>

                <span className="font-semibold text-white">
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              {/* Delivery */}
              <div className="mt-4 flex justify-between text-sm">
                <span className="text-[#c8b3b7]">
                  Delivery
                </span>

                <span className="text-[#d6a0a5]">
                  Not included
                </span>
              </div>

              <div className="my-6 h-px bg-[#70404b]" />

              {/* Total */}
              <div className="flex justify-between gap-3">
                <span className="text-xl font-light">
                  Total
                </span>

                <span className="text-xl font-semibold text-[#e8b7bd]">
                  LKR {subtotal.toLocaleString("en-LK")}
                </span>
              </div>

              <p className="mt-5 text-xs leading-6 text-[#b99da2]">
                Final delivery charges will be confirmed separately.
              </p>

              {/* Brand footer */}
              <div className="mt-7 border-t border-[#70404b] pt-5">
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
