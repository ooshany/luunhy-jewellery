
"use client";

import { useState } from "react";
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
  const { addToCart } = useCart();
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

  return (
    <main className="min-h-screen bg-[#f7f3ed] px-6 py-16 md:px-16">
      <div className="mx-auto max-w-6xl">

        <a
          href="/#shop"
          className="mb-10 inline-block text-sm tracking-widest text-[#9a8050] hover:underline"
        >
          ← BACK TO SHOP
        </a>

        <div className="grid gap-12 md:grid-cols-2">

          <div>
            {images.length > 0 ? (
              <img
                src={images[0].image_url}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center bg-[#eee7dc]">
                No product image available
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="mb-4 text-xs tracking-[0.3em] text-[#a38b5c]">
              LUUNHY JEWELLERY
            </p>

            <h1 className="mb-5 font-serif text-4xl text-[#29251f]">
              {product.name}
            </h1>

            <p className="mb-6 text-2xl text-[#a38b5c]">
              LKR {Number(product.price).toLocaleString("en-LK")}
            </p>

            <p className="mb-8 leading-8 text-[#777066]">
              {product.description ||
                "A beautiful piece from Luunhy Jewellery."}
            </p>

            <div className="mb-8 space-y-4 border-y border-[#d9cfbd] py-6 text-sm">
              <p>
                <span className="font-semibold">Material:</span>{" "}
                {product.material || "Not specified"}
              </p>

              <p>
                <span className="font-semibold">Gemstone:</span>{" "}
                {product.gemstone || "Not specified"}
              </p>

              <p>
                <span className="font-semibold">Weight:</span>{" "}
                {product.weight ?? "Not specified"}
              </p>

              <p>
                <span className="font-semibold">Availability:</span>{" "}
                {isInStock ? "In Stock" : "Currently Unavailable"}
              </p>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!isInStock}
              className="w-full bg-[#29251f] px-8 py-4 text-sm tracking-[0.2em] text-white transition hover:bg-[#a38b5c] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {!isInStock
                ? "OUT OF STOCK"
                : added
                  ? "ADDED TO CART ✓"
                  : "ADD TO CART"}
            </button>

          </div>
        </div>
      </div>
    </main>
  );
}
