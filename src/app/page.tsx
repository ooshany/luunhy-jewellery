
import { createClient } from "../../utils/supabase/server";
import CartIcon from "../components/CartIcon";
import Link from "next/link";

const categoryImages: Record<string, string> = {
  Rings:
    "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700&q=85",
  Necklaces:
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700&q=85",
  Earrings:
    "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=700&q=85",
  Bracelets:
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=700&q=85",
  Pendants:
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700&q=85",
  Gemstones:
    "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700&q=85",
};

const productTags: Record<string, string> = {
  "Golden Elegance Ring": "BEST SELLER",
  "Pearl Drop Necklace": "NEW ARRIVAL",
};

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const customerName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email?.split("@")[0] ||
    "My Account";

  const { data: categoryData } = await supabase
    .from("categories")
    .select("id, name, description")
    .order("name");

  const categories = (categoryData ?? []).map((category) => ({
    ...category,
    image:
      categoryImages[category.name] ??
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700&q=85",
  }));

  const { data: productData } = await supabase
    .from("products")
    .select(`
      id,
      name,
      price,
      is_available,
      product_images (
        image_url
      )
    `)
    .eq("is_available", true);

  const products = (productData ?? []).map((product) => ({
    id: product.id,
    name: product.name,
    price: `LKR ${Number(product.price).toLocaleString("en-LK")}`,
    image:
      product.product_images?.[0]?.image_url ??
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700&q=85",
    tag: productTags[product.name] ?? "",
  }));

  return (
    <main className="min-h-screen overflow-hidden bg-[#260b13] text-white">

      {/* Announcement bar */}
      <div className="bg-[#a9475b] px-4 py-3 text-center text-[9px] font-semibold tracking-[0.25em] text-white sm:text-[10px]">
        DISCOVER THE ART OF TIMELESS JEWELLERY
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#70404b]/50 bg-[#260b13]/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-8">

          {/* Logo */}
          <Link href="/" className="shrink-0 text-xl font-light tracking-[0.2em] md:text-2xl">
            LUUNHY<span className="text-[#d47788]">.</span>
            <span className="mt-1 block text-center text-[7px] tracking-[0.55em]">
              JEWELLERY
            </span>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-7 text-[10px] font-medium tracking-[0.15em] text-white/80 lg:flex">
            <Link href="/" className="transition hover:text-[#e8b7bd]">
              HOME
            </Link>

            <a href="#shop" className="transition hover:text-[#e8b7bd]">
              COLLECTIONS
            </a>

            <a href="#about" className="transition hover:text-[#e8b7bd]">
              OUR STORY
            </a>

            <a href="#contact" className="transition hover:text-[#e8b7bd]">
              CONTACT
            </a>
          </div>

          {/* Account and cart */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">

            {user ? (
              <Link
                href="/account"
                className="hidden rounded-full border border-[#70404b] px-4 py-2.5 text-[9px] tracking-widest transition hover:border-[#d47788] hover:bg-[#3b1924] sm:block"
              >
                {customerName.toUpperCase()}
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-full border border-[#70404b] px-5 py-2.5 text-[9px] tracking-widest transition hover:border-[#d47788] hover:bg-[#3b1924] sm:block"
              >
                LOGIN
              </Link>
            )}

            <CartIcon />

            <a
              href="#shop"
              className="rounded-full border border-[#d6a0a5] px-4 py-2.5 text-[9px] font-semibold tracking-widest transition hover:border-[#a9475b] hover:bg-[#a9475b] sm:px-6"
            >
              SHOP NOW
            </a>
          </div>
        </nav>
      </header>

      {/* Hero section */}
      <section className="relative flex min-h-[620px] items-center overflow-hidden md:min-h-[760px]">

        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=2000&q=90"
            alt="Elegant jewellery collection"
            className="h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#18070d]/90 via-[#3b101d]/65 to-[#641b2b]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#260b13] via-transparent to-black/20" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24 text-center md:px-12">

          <p className="mb-8 text-[9px] font-semibold tracking-[0.4em] text-[#e8b7bd] sm:text-xs">
            THE BEAUTY OF BEING UNIQUE
          </p>

          <h1 className="mx-auto max-w-5xl text-5xl font-light leading-[1.12] tracking-[-0.045em] sm:text-6xl md:text-7xl lg:text-8xl">
            Jewellery that
            <br />
            <span className="font-extralight text-white/65">
              speaks your story.
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-lg text-sm font-light leading-7 text-white/80 md:text-base">
            Discover jewellery that celebrates individuality.
            Thoughtfully selected pieces, timeless beauty and
            designs made to be yours.
          </p>

          <a
            href="#shop"
            className="mt-10 inline-flex items-center justify-center gap-4 rounded-full border border-[#a9475b] bg-[#a9475b] px-9 py-4 text-[10px] font-semibold tracking-[0.2em] text-white shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-[#c16a7b] hover:bg-[#c16a7b]"
          >
            EXPLORE COLLECTION
            <span className="text-lg">↗</span>
          </a>

          <div className="mt-20 text-[9px] tracking-[0.35em] text-white/60">
            LUUNHY JEWELLERY · SRI LANKA
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-4xl px-6 py-24 text-center md:py-32">

        <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
          A WORLD OF ELEGANCE
        </p>

        <h2 className="mt-6 text-4xl font-light tracking-tight md:text-6xl">
          More than jewellery.
          <br />
          <span className="text-white/50">
            A part of your story.
          </span>
        </h2>

        <p className="mx-auto mt-7 max-w-2xl text-sm font-light leading-8 text-white/65">
          At Luunhy, we believe every piece should mean something.
          Explore our carefully selected jewellery and discover
          something that feels uniquely yours.
        </p>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 pb-28">

        <div className="mb-12 text-center">
          <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
            FIND YOUR STYLE
          </p>

          <h2 className="mt-4 text-4xl font-light tracking-tight md:text-5xl">
            Explore Collections
          </h2>
        </div>

        {categories.length === 0 ? (
          <p className="py-12 text-center text-sm text-white/60">
            Collections will be available soon.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => (
              <a
                href="#shop"
                key={category.id}
                className="group"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#70404b] bg-[#32131d] transition duration-300 group-hover:border-[#a9475b]">

                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b080e]/90 via-transparent to-transparent" />

                  <div className="absolute inset-x-3 bottom-4 rounded-full border border-white/20 bg-[#260b13]/60 px-3 py-3 text-center backdrop-blur-sm transition group-hover:border-[#d6a0a5] group-hover:bg-[#641b2b]/80">
                    <h3 className="text-xs font-medium tracking-widest text-white md:text-sm">
                      {category.name.toUpperCase()}
                    </h3>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Featured products */}
      <section id="shop" className="bg-[#32131d] px-6 py-24 md:py-28">

        <div className="mx-auto max-w-7xl">

          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>
              <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
                SELECTED WITH LOVE
              </p>

              <h2 className="mt-4 text-4xl font-light tracking-tight md:text-5xl">
                Featured Pieces
              </h2>
            </div>

            <a
              href="#shop"
              className="inline-flex w-fit items-center gap-3 rounded-full border border-[#70404b] px-6 py-3 text-[9px] font-semibold tracking-[0.15em] text-white/80 transition hover:border-[#d6a0a5] hover:bg-[#3b1924] hover:text-white"
            >
              EXPLORE ALL PIECES
              <span>↗</span>
            </a>
          </div>

          {products.length === 0 ? (
            <p className="rounded-3xl border border-[#70404b] bg-[#260b13] px-6 py-16 text-center text-sm text-white/60">
              Our collection is being updated. Please visit us again soon.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-7 lg:grid-cols-4">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-3xl border border-[#70404b] bg-[#260b13] p-3 transition duration-300 hover:-translate-y-1 hover:border-[#a9475b] sm:p-4"
                >

                  <Link href={`/products/${product.id}`}>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#3b1924]">

                      {product.tag && (
                        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/20 bg-[#a9475b] px-3 py-2 text-[8px] font-semibold tracking-widest text-white">
                          {product.tag}
                        </span>
                      )}

                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>

                    <h3 className="mt-5 text-sm font-medium tracking-wide text-white transition group-hover:text-[#e8b7bd] md:text-base">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm font-medium text-[#e8b7bd]">
                      {product.price}
                    </p>
                  </Link>

                  <Link
                    href={`/products/${product.id}`}
                    className="mt-5 flex w-full items-center justify-center rounded-full border border-[#70404b] px-4 py-3 text-[9px] font-semibold tracking-[0.16em] text-white transition hover:border-[#a9475b] hover:bg-[#a9475b]"
                  >
                    VIEW DETAILS
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Custom jewellery */}
      <section id="custom" className="grid overflow-hidden bg-[#3b1924] md:grid-cols-2">

        <div className="min-h-[400px] overflow-hidden md:min-h-[550px]">
          <img
            src="https://images.unsplash.com/photo-1603561596112-0a132b757442?w=1200&q=85"
            alt="Personalised jewellery design"
            className="h-full w-full object-cover transition duration-700 hover:scale-105"
          />
        </div>

        <div className="flex flex-col justify-center px-8 py-20 md:px-16 lg:px-24">

          <p className="text-[10px] font-semibold tracking-[0.4em] text-[#e8b7bd]">
            DESIGNED AROUND YOU
          </p>

          <h2 className="mt-6 text-4xl font-light leading-tight tracking-tight md:text-6xl">
            Imagine it.
            <br />
            <span className="text-white/55">
              Make it yours.
            </span>
          </h2>

          <p className="mt-7 text-sm font-light leading-8 text-white/70">
            Have a jewellery design in mind? Bring your ideas to life
            with a personalised creation. Choose your preferred
            gemstone, metal, size and style.
          </p>

          <Link
            href="/#contact"
            className="mt-9 inline-flex w-fit items-center justify-center gap-3 rounded-full border border-[#d6a0a5] px-8 py-4 text-[10px] font-semibold tracking-[0.17em] transition hover:border-[#a9475b] hover:bg-[#a9475b]"
          >
            DISCOVER CUSTOM DESIGNS
            <span>↗</span>
          </Link>
        </div>
      </section>

      {/* About Luunhy */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-28">

        <div className="text-center">
          <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
            WHY LUUNHY
          </p>

          <h2 className="mt-5 text-4xl font-light tracking-tight md:text-5xl">
            The details make the difference.
          </h2>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 md:grid-cols-4">

          {[
            {
              icon: "✧",
              title: "Thoughtful Designs",
              description: "Pieces selected with attention to every detail.",
            },
            {
              icon: "◇",
              title: "Beautiful Gemstones",
              description: "Discover unique gemstones and their beauty.",
            },
            {
              icon: "♡",
              title: "Made for You",
              description: "Personalised jewellery inspired by your vision.",
            },
            {
              icon: "✦",
              title: "Personal Service",
              description: "A shopping experience centred around you.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="rounded-3xl border border-[#70404b] bg-[#32131d] px-6 py-9 text-center transition duration-300 hover:-translate-y-1 hover:border-[#a9475b]"
            >
              <span className="text-4xl font-light text-[#d47788]">
                {feature.icon}
              </span>

              <h3 className="mt-5 text-sm font-semibold tracking-wide">
                {feature.title}
              </h3>

              <p className="mt-3 text-xs font-light leading-7 text-white/60">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Brand message */}
      <section className="bg-[#32131d] px-6 py-24 text-center">

        <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
          LUUNHY JEWELLERY
        </p>

        <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-light leading-tight md:text-5xl">
          Every detail tells a story.
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-sm font-light leading-8 text-white/65">
          Find jewellery that reflects your individuality.
          Celebrate your moments with pieces chosen just for you.
        </p>

        <a
          href="#shop"
          className="mt-9 inline-flex items-center justify-center gap-3 rounded-full border border-[#a9475b] bg-[#a9475b] px-9 py-4 text-[10px] font-semibold tracking-[0.18em] transition hover:-translate-y-1 hover:bg-[#c16a7b]"
        >
          DISCOVER THE COLLECTION
          <span>↗</span>
        </a>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-[#70404b] bg-[#18070d] px-6 py-16">

        <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-3">

          {/* Brand */}
          <div>
            <h2 className="text-3xl font-light tracking-[0.2em]">
              LUUNHY<span className="text-[#d47788]">.</span>
            </h2>

            <p className="mt-5 max-w-xs text-xs font-light leading-7 text-white/55">
              Jewellery made meaningful. Discover timeless elegance
              and personalised designs with Luunhy Jewellery.
            </p>

            <p className="mt-5 text-[9px] tracking-[0.25em] text-[#d6a0a5]">
              ELEGANCE IN EVERY DETAIL.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.3em] text-[#e8b7bd]">
              QUICK LINKS
            </h3>

            <div className="mt-6 flex flex-col items-start gap-4 text-xs font-light text-white/60">
              <a href="#shop" className="transition hover:text-[#e8b7bd]">
                Shop Collection
              </a>

              <a href="#custom" className="transition hover:text-[#e8b7bd]">
                Custom Jewellery
              </a>

              <a href="#about" className="transition hover:text-[#e8b7bd]">
                Our Story
              </a>

              <Link href="/account" className="transition hover:text-[#e8b7bd]">
                My Account
              </Link>

              <Link href="/my-orders" className="transition hover:text-[#e8b7bd]">
                My Orders
              </Link>

              <Link href="/cart" className="transition hover:text-[#e8b7bd]">
                Shopping Bag
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.3em] text-[#e8b7bd]">
              GET IN TOUCH
            </h3>

            <div className="mt-6 space-y-4 text-xs font-light leading-7 text-white/60">
              <p>Sri Lanka</p>
              <p>Discover our latest jewellery collections and updates.</p>

              <a
                href="#shop"
                className="inline-flex items-center gap-2 rounded-full border border-[#70404b] px-5 py-3 text-[9px] font-semibold tracking-widest text-white transition hover:border-[#a9475b] hover:bg-[#a9475b]"
              >
                EXPLORE COLLECTION
                <span>↗</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-7xl border-t border-[#70404b] pt-7 text-center text-[9px] tracking-widest text-white/40">
          © 2026 LUUNHY JEWELLERY. ALL RIGHTS RESERVED.
        </div>
      </footer>
    </main>
  );
}
