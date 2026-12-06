
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../../../context/CartContext";

type ProductDetailsProps = {
  product: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    material: string | null;
    gemstone: string | null;
    weight: number | null;
    stock_quantity: number;
    is_available: boolean;
    product_images: {
      image_url: string;
    }[];
  };
};

export function ProductDetailsClient({
  product,
}: ProductDetailsProps) {
  const { addToCart, buyNow } = useCart();
  const router = useRouter();

  const [added, setAdded] = useState(false);

  const images = product.product_images ?? [];

  const isInStock =
    product.is_available && product.stock_quantity > 0;

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: images[0]?.image_url ?? "",
    });

    setAdded(true);
  };

  const handleBuyNow = () => {
    if (!isInStock) return;

    buyNow({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: images[0]?.image_url ?? "",
    });

    router.push("/checkout");
  };

  return (
    <main className="min-h-screen bg-[#260b13] px-6 py-10 font-[var(--font-manrope)] text-white md:px-16 md:py-14">
      <div className="mx-auto max-w-6xl">
        <a
          href="/#shop"
          className="mb-10 inline-block text-sm tracking-widest text-[#d6a0a5] transition hover:text-white"
        >
          ← BACK TO SHOP
        </a>

        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            {images.length > 0 ? (
              <img
                src={images[0].image_url}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center bg-[#401522] text-sm text-[#e5c7ca]">
                No product image available
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-4 text-xs tracking-[0.3em] text-[#d6a0a5]">
              LUUNHY JEWELLERY
            </p>

            <h1 className="mb-5 text-4xl font-light tracking-wide md:text-5xl">
              {product.name}
            </h1>

            <p className="mb-6 text-2xl font-light text-[#e0a2a8]">
              LKR {Number(product.price).toLocaleString("en-LK")}
            </p>

            <p className="mb-8 leading-8 text-[#e2cfd2]">
              {product.description ||
                "A beautiful piece from Luunhy Jewellery."}
            </p>

            <div className="mb-8 space-y-4 border-y border-[#71404c] py-6 text-sm text-[#f4e9eb]">
              <p>
                <span className="font-semibold text-white">
                  Material:
                </span>{" "}
                {product.material || "Not specified"}
              </p>

              <p>
                <span className="font-semibold text-white">
                  Gemstone:
                </span>{" "}
                {product.gemstone || "Not specified"}
              </p>

              <p>
                <span className="font-semibold text-white">
                  Weight:
                </span>{" "}
                {product.weight ?? "Not specified"}
              </p>

              <p>
                <span className="font-semibold text-white">
                  Availability:
                </span>{" "}
                {isInStock ? "In Stock" : "Currently Unavailable"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                onClick={handleAddToCart}
                disabled={!isInStock}
                className="w-full bg-[#7b293d] px-4 py-4 text-xs font-semibold tracking-widest text-white transition hover:bg-[#a9475b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!isInStock
                  ? "OUT OF STOCK"
                  : added
                    ? "ADDED TO CART ✓"
                    : "ADD TO CART"}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={!isInStock}
                className="w-full border border-[#d6a0a5] bg-transparent px-4 py-4 text-xs font-semibold tracking-widest text-white transition hover:bg-[#d6a0a5] hover:text-[#260b13] disabled:cursor-not-allowed disabled:opacity-50"
              >
                BUY NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
