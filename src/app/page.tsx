
import { createClient } from "../../utils/supabase/server";
import CartIcon from "../components/CartIcon";
import Link from "next/link";
import CategoryCarousel from "../components/CategoryCarousel";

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

  // Fetch categories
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

  // Fetch only four featured products for homepage
  const { data: productData } = await supabase
    .from("products")
    .select(`
      id,
      name,
      price,
      is_available,
      created_at,
      product_images (
        image_url
      )
    `)
    .eq("is_available", true)
    .order("created_at", { ascending: false })
    .limit(4);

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
      <div className="relative z-[60] bg-[#a9475b] px-4 py-3 text-center text-[9px] font-semibold tracking-[0.25em] text-white sm:text-[10px]">
        DISCOVER THE ART OF TIMELESS JEWELLERY
      </div>

      {/* Navigation */}
      <header className="absolute top-[42px] left-0 z-50 w-full bg-transparent">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-8">

          {/* Official Luunhy Logo */}
          <Link href="/" className="flex shrink-0 items-center">
            <img
              src="/images/luunhy-logo.png"
              alt="Luunhy Jewellery"
              className="h-12 w-auto object-contain md:h-14"
            />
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

        {/* Hero background video */}
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover object-center"
          >
            <source src="/videos/luunhy-hero.mp4" type="video/mp4" />
          </video>

          {/* Dark overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#18070d]/90 via-[#3b101d]/65 to-[#641b2b]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#260b13] via-transparent to-black/20" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24 text-center md:px-12">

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

      {/* Categories - Interactive Centre Focus Carousel */}
      <section className="overflow-hidden bg-[#18070d] px-5 py-24 md:py-28">

        <div className="mb-8 text-center">
          <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
            FIND YOUR STYLE
          </p>

          <h2 className="mt-4 text-4xl font-light tracking-tight text-white md:text-5xl">
            Explore Collections
          </h2>

          <p className="mx-auto mt-4 max-w-md text-xs font-light leading-7 text-white/50">
            Discover jewellery that reflects your individuality.
            Find the perfect piece for every moment.
          </p>
        </div>

        <CategoryCarousel categories={categories} />

      </section>

      {/* Featured Jewellery */}
      <section id="shop" className="bg-[#260b13] px-6 py-24 md:py-32">
        <div className="mx-auto max-w-7xl">

          {/* Section heading */}
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">

            <div>
              <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
                SELECTED WITH LOVE
              </p>

              <h2 className="mt-4 text-4xl font-light tracking-tight text-white md:text-6xl">
                Featured Pieces
              </h2>

              <p className="mt-4 max-w-md text-sm font-light leading-7 text-white/55">
                A selection of our favourite pieces, thoughtfully chosen
                to make every moment special.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex w-fit items-center gap-4 rounded-full border border-[#d6a0a5]/60 px-7 py-4 text-[10px] font-semibold tracking-[0.18em] text-white transition duration-300 hover:border-[#d6a0a5] hover:bg-[#a9475b]"
            >
              EXPLORE ALL PIECES
              <span className="text-base">↗</span>
            </Link>
          </div>

          {/* Featured product cards */}
          {products.length === 0 ? (
            <p className="py-16 text-center text-sm text-white/60">
              Our collection is being updated. Please visit us again soon.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4 md:gap-x-8">

              {products.map((product) => (
                <article key={product.id} className="group">

                  <Link
                    href={`/products/${product.id}`}
                    className="block"
                  >
                    {/* Product image */}
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[#32131d]">

                      {product.tag && (
                        <span className="absolute left-3 top-3 z-10 rounded-full bg-[#a9475b] px-3 py-2 text-[8px] font-semibold tracking-widest text-white">
                          {product.tag}
                        </span>
                      )}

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
                      <h3 className="text-sm font-medium text-white transition group-hover:text-[#e8b7bd] md:text-base">
                        {product.name}
                      </h3>

                      <p className="mt-2 text-xs font-medium tracking-wide text-[#d6a0a5]">
                        {product.price}
                      </p>
                    </div>
                  </Link>

                </article>
              ))}

            </div>
          )}

          {/* Full collection link */}
          <div className="mt-16 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-4 rounded-full bg-[#a9475b] px-10 py-4 text-[10px] font-semibold tracking-[0.2em] text-white transition duration-300 hover:-translate-y-1 hover:bg-[#c16a7b]"
            >
              DISCOVER THE FULL COLLECTION
              <span className="text-base">↗</span>
            </Link>
          </div>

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

      
      {/* Our Story */}
      <section
        id="about"
        className="overflow-hidden bg-[#260b13] px-6 py-24 md:py-32"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2 md:gap-20">

          {/* Story image */}
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden rounded-[24px]">
              <img
                src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1200&q=90"
                alt="Elegant jewellery collection"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="absolute -bottom-6 -right-3 rounded-2xl border border-[#70404b] bg-[#32131d] px-6 py-5 md:-right-6">
              <p className="text-[9px] tracking-[0.3em] text-[#d6a0a5]">
                OUR PHILOSOPHY
              </p>
              <p className="mt-2 text-lg font-light text-white">
                Elegance in Every Detail.
              </p>
            </div>
          </div>

          {/* Story content */}
          <div className="py-5">

            <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
              THE STORY OF LUUNHY
            </p>

            <h2 className="mt-6 text-4xl font-light leading-tight tracking-tight md:text-6xl">
              A New Beginning.
              <span className="block text-white/55">
                A Timeless Vision.
              </span>
            </h2>

            <div className="mt-8 space-y-5 text-sm font-light leading-8 text-white/65">

              <p>
                Every beautiful journey begins with an idea.
                Luunhy Jewellery was created from a love for
                elegant jewellery, beautiful gemstones and the
                little details that make every piece special.
              </p>

              <p>
                As a new jewellery brand from Sri Lanka, our
                vision is to create a space where everyone can
                discover pieces that reflect their individuality.
                We bring together thoughtfully selected jewellery,
                beautiful designs and gemstone-inspired elegance
                for different styles and occasions.
              </p>

              <p>
                We believe jewellery is more than an accessory.
                It can celebrate a milestone, hold a precious
                memory or simply make an ordinary day feel special.
              </p>

              <p>
                From everyday favourites to statement pieces
                and personalised jewellery, we want every
                Luunhy experience to feel meaningful.
              </p>

            </div>

            <div className="mt-9 border-l border-[#a9475b] pl-5">
              <p className="text-base font-light italic leading-7 text-[#e8b7bd]">
                Our journey is just beginning, and we'd love
                for you to be part of it.
              </p>
            </div>

            <Link
              href="/shop"
              className="mt-10 inline-flex items-center gap-4 rounded-full border border-[#d6a0a5] px-8 py-4 text-[10px] font-semibold tracking-[0.18em] text-white transition duration-300 hover:border-[#a9475b] hover:bg-[#a9475b]"
            >
              EXPLORE OUR COLLECTION
              <span>↗</span>
            </Link>

          </div>
        </div>

        {/* Brand values */}
        <div className="mx-auto mt-28 max-w-7xl">

          <div className="text-center">
            <p className="text-[10px] font-semibold tracking-[0.4em] text-[#d47788]">
              WHAT INSPIRES US
            </p>

            <h3 className="mt-5 text-3xl font-light tracking-tight md:text-4xl">
              What Makes Luunhy Special
            </h3>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 md:grid-cols-4">

            {[
              {
                icon: "✧",
                title: "Individuality",
                description:
                  "Discover pieces that reflect your personality and personal style.",
              },
              {
                icon: "◇",
                title: "Beautiful Details",
                description:
                  "Explore jewellery and gemstones chosen for their distinctive beauty.",
              },
              {
                icon: "♡",
                title: "Meaningful Moments",
                description:
                  "Find special pieces for celebrations, memories and everyday moments.",
              },
              {
                icon: "✦",
                title: "Personal Expression",
                description:
                  "Bring your own ideas to life with personalised jewellery designs.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="px-6 py-9 text-center transition duration-300"
              >
                <span className="text-4xl font-light text-[#d47788]">
                  {feature.icon}
                </span>

                <h4 className="mt-5 text-sm font-semibold tracking-wide text-white">
                  {feature.title}
                </h4>

                <p className="mt-3 text-xs font-light leading-7 text-white/55">
                  {feature.description}
                </p>
              </div>
            ))}

          </div>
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

              <Link href="/shop" className="transition hover:text-[#e8b7bd]">
                Shop Collection
              </Link>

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

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full border border-[#70404b] px-5 py-3 text-[9px] font-semibold tracking-widest text-white transition hover:border-[#a9475b] hover:bg-[#a9475b]"
              >
                EXPLORE COLLECTION
                <span>↗</span>
              </Link>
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
