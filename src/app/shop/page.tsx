
import Link from "next/link";
import { createClient } from "../../../utils/supabase/server";

export default async function ShopPage() {
  const supabase = await createClient();

  const { data: productData, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      description,
      price,
      material,
      gemstone,
      is_available,
      stock_quantity,
      product_images (
        image_url
      )
    `)
    .eq("is_available", true)
    .order("created_at", { ascending: false });

  const products = (productData ?? []).map((product) => ({
    id: product.id,
    name: product.name,
    description: product.description,
    price: `LKR ${Number(product.price).toLocaleString("en-LK")}`,
    image:
      product.product_images?.[0]?.image_url ??
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700&q=85",
    material: product.material,
    gemstone: product.gemstone,
  }));

  return (
    <main className="min-h-screen bg-[#260b13] text-white">

      {/* Header */}
      <header className="border-b border-white/10">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">

          <Link href="/" className="flex items-center">
            <img
              src="/images/luunhy-logo.png"
              alt="Luunhy Jewellery"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="text-[10px] tracking-widest text-white/70 transition hover:text-white"
            >
              HOME
            </Link>

            <Link
              href="/cart"
              className="rounded-full border border-white/20 px-5 py-3 text-[9px] tracking-widest transition hover:bg-[#a9475b]"
            >
              SHOPPING BAG
            </Link>
          </div>

        </nav>
      </header>

      {/* Shop introduction */}
      <section className="mx-auto max-w-7xl px-6 pb-14 pt-20 text-center md:pt-28">

        <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
          THE LUUNHY COLLECTION
        </p>

        <h1 className="mt-5 text-5xl font-light tracking-tight md:text-7xl">
          Discover Your
          <span className="block text-white/55">
            Perfect Piece.
          </span>
        </h1>

        <p className="mx-auto mt-7 max-w-xl text-sm font-light leading-8 text-white/55">
          Explore our complete jewellery collection.
          From timeless classics to unique statement pieces,
          discover something that feels like you.
        </p>

        <p className="mt-8 text-[10px] tracking-[0.2em] text-[#d6a0a5]">
          {products.length} PIECES AVAILABLE
        </p>

      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-6 pb-28">

        {error ? (
          <div className="py-20 text-center">
            <p className="text-sm text-white/60">
              Unable to load our collection right now.
              Please try again later.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl bg-[#32131d] px-6 py-20 text-center">
            <h2 className="text-2xl font-light">
              No products available yet
            </h2>

            <p className="mt-4 text-sm text-white/55">
              Please visit us again soon to explore our collection.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex rounded-full bg-[#a9475b] px-8 py-4 text-[10px] font-semibold tracking-widest transition hover:bg-[#c16a7b]"
            >
              BACK TO HOME
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 md:grid-cols-4 md:gap-x-8">

            {products.map((product) => (
              <article key={product.id} className="group">

                <Link href={`/products/${product.id}`}>

                  {/* Product image */}
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[#32131d]">

                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#16060b]/30 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

                    <span className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-3 whitespace-nowrap rounded-full bg-white px-5 py-3 text-[9px] font-semibold tracking-widest text-[#260b13] opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      VIEW DETAILS ↗
                    </span>

                  </div>

                  {/* Product information */}
                  <div className="mt-5">

                    <h2 className="text-sm font-medium text-white transition group-hover:text-[#e8b7bd] md:text-base">
                      {product.name}
                    </h2>

                    <p className="mt-2 text-xs font-medium text-[#d6a0a5]">
                      {product.price}
                    </p>

                    {product.material && (
                      <p className="mt-2 text-[10px] text-white/45">
                        {product.material}
                      </p>
                    )}

                  </div>

                </Link>

              </article>
            ))}

          </div>
        )}

      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#18070d] px-6 py-9 text-center">
        <Link
          href="/"
          className="text-[10px] tracking-[0.2em] text-white/60 transition hover:text-white"
        >
          ← BACK TO LUUNHY JEWELLERY
        </Link>

        <p className="mt-5 text-[9px] tracking-widest text-white/35">
          © 2026 LUUNHY JEWELLERY. ALL RIGHTS RESERVED.
        </p>
      </footer>

    </main>
  );
}
