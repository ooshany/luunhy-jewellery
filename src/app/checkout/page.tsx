
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";


export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");


  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );



const handlePlaceOrder = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setErrorMessage("");

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  if (!whatsappNumber) {
    setErrorMessage("WhatsApp number is not configured.");
    return;
  }

  // Open a new tab immediately so the browser allows WhatsApp to open
  const whatsappWindow = window.open("about:blank", "_blank");

  if (!whatsappWindow) {
    setErrorMessage("Please allow pop-ups for this website and try again.");
    return;
  }

  const formData = new FormData(event.currentTarget);

  const orderData = {
    customer_name: String(formData.get("customer_name") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || ""),
    delivery_address: String(formData.get("delivery_address") || ""),
    city: String(formData.get("city") || ""),
    postal_code: String(formData.get("postal_code") || ""),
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
${cartItems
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

    // Open WhatsApp in the new tab
    whatsappWindow.location.href = whatsappURL;

    // Return the original website tab to the homepage
    window.location.href = "/";
  } catch (error) {
    whatsappWindow.close();

    setErrorMessage(
      error instanceof Error
        ? error.message
        : "Something went wrong. Please try again."
    );

    setLoading(false);
  }
};


  return (
    <main className="min-h-screen bg-[#fcfaf6] px-6 py-16 text-[#30271f] md:px-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/cart"
          className="text-xs tracking-widest text-[#a88b5b] hover:underline"
        >
          ← BACK TO SHOPPING BAG
        </Link>

        <h1 className="mt-8 font-serif text-4xl">
          Checkout
        </h1>

        <p className="mt-3 text-sm text-[#796f64]">
          Submit your purchase request and continue to
          WhatsApp for bank transfer details.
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
                Payment Process
              </h2>

              <div className="border border-[#d9cfbd] bg-[#f3eee6] p-5">
                <p className="font-medium">
                  Bank Transfer via WhatsApp
                </p>

                <p className="mt-3 text-sm leading-7 text-[#796f64]">
                  After submitting your purchase request,
                  you will be redirected to our WhatsApp
                  account. We will share our bank account
                  details. You can then make the bank
                  transfer and send us your payment receipt.
                </p>

                <p className="mt-3 text-sm font-medium">
                  Your order will be confirmed after
                  payment verification.
                </p>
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
  className="flex w-full items-center justify-center gap-3 bg-[#30271f] px-8 py-4 text-xs tracking-widest text-white transition hover:bg-[#a88b5b] disabled:cursor-not-allowed disabled:opacity-60"
>
  {loading ? (
    "REDIRECTING TO WHATSAPP..."
  ) : (
    <>
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-lg">
        ☎
      </span>
      SUBMIT REQUEST VIA WHATSAPP
    </>
  )}
</button>
          </form>

          <aside className="h-fit bg-[#f3eee6] p-7">
            <h2 className="font-serif text-2xl">
              Your Order
            </h2>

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
                    LKR{" "}
                    {(item.price * item.quantity).toLocaleString(
                      "en-LK"
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-[#d9cfbd] pt-5">
              <div className="flex justify-between font-semibold">
                <span>Subtotal</span>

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
