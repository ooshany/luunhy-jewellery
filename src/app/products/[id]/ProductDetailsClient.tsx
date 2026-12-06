
"use client";

import { useState } from "react";
import Link from "next/link";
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
  const [selectedImage, setSelectedImage] = useState(0);

  const images = product.product_images ?? [];

  const isInStock =
    product.is_available && product.stock_quantity > 0;

  const currentImage = images[selectedImage]?.image_url ?? "";

  const handleAddToCart = () => {
    if (!isInStock) return;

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
    <main className="relative min-h-screen overflow-hidden bg-[#260b13] px-5 py-10 text-white sm:px-8 md:py-14">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#a9475b]/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-[#70404b] pb-7">
          <Link href="/" className="block">
            <span className="text-3xl font-light tracking-[0.25em]">
              LUUNHY
            </span>

            <span className="mt-2 block text-[8px] tracking-[0.5em] text-[#d6a0a5]">
              JEWELLERY
            </span>
          </Link>

          <Link
            href="/#shop"
            className="rounded-full border border-[#70404b] px-6 py-3 text-[10px] font-semibold tracking-[0.2em] text-[#d6a0a5] transition hover:border-[#d47788] hover:bg-[#a9475b] hover:text-white"
          >
            ← BACK TO SHOP
          </Link>
        </header>

        {/* Product details */}
        <section className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">

          {/* Product image gallery */}
          <div>
            <div className="overflow-hidden rounded-[28px] border border-[#70404b] bg-[#32131d]">
              {currentImage ? (
                <img
                  src={currentImage}
                  alt={product.name}
                  className="aspect-square w-full object-cover transition duration-500"
                />
              ) : (
                <div className="flex aspect-square items-center justify-center px-6 text-center text-sm text-[#d6a0a5]">
                  No product image available
                </div>
              )}
            </div>

            {/* Image thumbnails */}
            {images.length > 1 && (
              <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((image, index) => (
                  <button
                    key={`${image.image_url}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === index}
                    className={`overflow-hidden rounded-2xl border-2 transition ${
                      selectedImage === index
                        ? "border-[#d47788]"
                        : "border-[#70404b] opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={image.image_url}
                      alt={`${product.name} view ${index + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <p className="mt-5 text-center text-[9px] tracking-[0.3em] text-[#8f6d76]">
              LUUNHY JEWELLERY · ELEGANCE IN EVERY DETAIL
            </p>
          </div>

          {/* Product information */}
          <div className="flex flex-col">

            <p className="text-[10px] font-semibold tracking-[0.35em] text-[#d47788]">
              LUUNHY EXCLUSIVE COLLECTION
            </p>

            <h1 className="mt-5 text-3xl font-light leading-tight tracking-wide sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mt-7">
              <p className="text-[9px] tracking-[0.3em] text-[#b99da3]">
                PRICE
              </p>

              <p className="mt-2 text-3xl font-light text-[#e0a2a8]">
                LKR{" "}
                {Number(product.price).toLocaleString("en-LK", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            {/* Stock indicator */}
            <div className="mt-6">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-medium tracking-wide ${
                  isInStock
                    ? "border-green-400/30 bg-green-950/30 text-green-200"
                    : "border-red-400/30 bg-red-950/30 text-red-200"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isInStock ? "bg-green-400" : "bg-red-400"
                  }`}
                />
                {isInStock ? "AVAILABLE" : "CURRENTLY UNAVAILABLE"}
              </span>
            </div>

            {/* Description */}
            <div className="mt-8">
              <h2 className="text-[10px] font-semibold tracking-[0.25em] text-[#d6a0a5]">
                PRODUCT DESCRIPTION
              </h2>

              <p className="mt-4 text-sm leading-8 text-[#c8b3b7]">
                {product.description ||
                  "A beautiful piece from Luunhy Jewellery, thoughtfully selected to add elegance to every moment."}
              </p>
            </div>

            {/* Product specifications */}
            <div className="mt-8 rounded-[24px] border border-[#70404b] bg-[#32131d]/80 p-6 sm:p-7">
              <h2 className="text-[10px] font-semibold tracking-[0.3em] text-[#d47788]">
                PRODUCT DETAILS
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-center justify-between gap-4 border-b border-[#70404b]/70 pb-4">
                  <span className="text-sm text-[#b99da3]">
                    Material
                  </span>

                  <span className="text-right text-sm text-white">
                    {product.material || "Not specified"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-[#70404b]/70 pb-4">
                  <span className="text-sm text-[#b99da3]">
                    Gemstone
                  </span>

                  <span className="text-right text-sm text-white">
                    {product.gemstone || "Not specified"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-[#70404b]/70 pb-4">
                  <span className="text-sm text-[#b99da3]">
                    Weight
                  </span>

                  <span className="text-right text-sm text-white">
                    {product.weight ?? "Not specified"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-[#b99da3]">
                    Availability
                  </span>

                  <span className="text-right text-sm text-white">
                    {isInStock ? "In Stock" : "Out of Stock"}
                  </span>
                </div>
              </div>
            </div>

            {/* Shopping buttons */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isInStock}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#a9475b] px-5 py-5 text-[10px] font-semibold tracking-[0.2em] text-white transition hover:-translate-y-0.5 hover:bg-[#c16a7b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {!isInStock
                  ? "OUT OF STOCK"
                  : added
                    ? "ADDED TO CART ✓"
                    : "ADD TO CART"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!isInStock}
                className="w-full rounded-full border border-[#d6a0a5] bg-transparent px-5 py-5 text-[10px] font-semibold tracking-[0.2em] text-[#f0cbd1] transition hover:-translate-y-0.5 hover:bg-[#d6a0a5] hover:text-[#260b13] disabled:cursor-not-allowed disabled:opacity-50"
              >
                BUY NOW ↗
              </button>
            </div>

            <p className="mt-5 text-center text-[10px] leading-6 text-[#a98c93]">
              Place your purchase request and complete payment through
              bank transfer with our team.
            </p>
          </div>
        </section>

        {/* Bottom navigation */}
        <div className="mt-16 border-t border-[#70404b] pt-8 text-center">
          <Link
            href="/#shop"
            className="text-[10px] tracking-[0.25em] text-[#d6a0a5] transition hover:text-white"
          >
            ← EXPLORE MORE JEWELLERY
          </Link>
        </div>
      </div>
    </main>
  );
}
