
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
      aria-label={`Shopping cart with ${totalItems} items`}
      className="relative inline-flex items-center justify-center p-2 text-[#29251f] hover:text-[#a38b5c]"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
        <circle cx="10" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
      </svg>

      {totalItems > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#a38b5c] px-1 text-[10px] text-white">
          {totalItems}
        </span>
      )}
    </Link>
  );
}

