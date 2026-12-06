
"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";

export default function CartIcon() {
  const { cartItems } = useCart();

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <Link
      href="/cart"
      aria-label={`Shopping bag with ${totalItems} items`}
      className="relative inline-flex items-center justify-center text-white transition hover:text-[#d6a0a5]"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>

      {totalItems > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#a9475b] px-1 text-[10px] text-white">
          {totalItems}
        </span>
      )}
    </Link>
  );
}
