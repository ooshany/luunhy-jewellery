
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

  const { data: categoryData, error } = await supabase
    .from("categories")
    .select("id, name, description")
    .order("name");

  if (error) {
    console.error("Error fetching categories:", error.message);
  }

  const categories = (categoryData ?? []).map((category) => ({
    ...category,
    image:
      categoryImages[category.name] ??
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700&q=85",
  }));

  const { data: productData, error: productError } = await supabase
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

if (productError) {
  console.error("Product fetching error:", productError.message);
}

const products = (productData ?? []).map((product) => ({
  id: product.id,
  name: product.name,
  price: `LKR ${Number(product.price).toLocaleString("en-LK")}`,
  image:
    product.product_images?.[0]?.image_url ??
    "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=700&q=85",
  tag: productTags[product.name] ?? "",
}));

console.log("Products loaded on homepage:", products.length);

  return (
    <main className="min-h-screen bg-[#fcfaf6] text-[#30271f]">
      {/* Announcement */}
      <div className="bg-[#a88b5b] px-4 py-2 text-center text-xs tracking-[0.2em] text-white">
        COMPLIMENTARY ISLANDWIDE DELIVERY ON SELECTED ORDERS
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#e9e2d7] bg-[#fcfaf6]/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#" className="font-serif text-3xl tracking-[0.16em]">
            LUUNHY<span className="text-[#b49562]">.</span>
            <span className="mt-1 block text-center font-sans text-[9px] tracking-[0.42em]">JEWELLERY</span>
          </a>

          <div className="hidden items-center gap-9 text-xs tracking-[0.16em] md:flex">
            <a href="#" className="hover:text-[#a88b5b]">HOME</a>
            <a href="#shop" className="hover:text-[#a88b5b]">SHOP</a>
            <a href="#custom" className="hover:text-[#a88b5b]">CUSTOM JEWELLERY</a>
            <a href="#about" className="hover:text-[#a88b5b]">OUR STORY</a>
            <a href="#contact" className="hover:text-[#a88b5b]">CONTACT</a>
          </div>

          <div className="flex items-center gap-5 text-sm">
    <a href="#shop" aria-label="Search">⌕</a>

    {user ? (
  <Link
    href="/account"
    className="tracking-widest hover:text-[#a88b5b]"
  >
    {customerName.toUpperCase()}
  </Link>
) : (
  <Link
    href="/login"
    className="tracking-widest hover:text-[#a88b5b]"
  >
    LOGIN
  </Link>
)}

    <CartIcon />
  </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-152.5 items-center overflow-hidden bg-[#e9e1d5]">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=2000&q=90"
            alt="Elegant gold jewellery collection"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#211a14]/75 via-[#211a14]/35 to-transparent" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-8 py-24 text-white">
          <p className="mb-6 text-xs tracking-[0.4em] text-[#e7cda0]">
            THE ART OF ELEGANCE
          </p>
          <h1 className="max-w-2xl font-serif text-5xl leading-tight md:text-7xl">
            Jewellery That
            <br />
            Tells Your Story.
          </h1>
          <p className="mt-7 max-w-md text-sm leading-7 text-white/85">
            Discover timeless pieces and beautifully personalised designs,
            created to celebrate your most meaningful moments.
          </p>
          <a
            href="#shop"
            className="mt-10 inline-block border border-[#d7bd91] bg-[#b49562] px-9 py-4 text-xs tracking-[0.2em] transition hover:bg-[#967748]"
          >
            EXPLORE COLLECTION
          </a>
        </div>
      </section>

      {/* Intro */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="text-xs tracking-[0.35em] text-[#a88b5b]">WELCOME TO LUUNHY</p>
        <h2 className="mt-5 font-serif text-4xl md:text-5xl">
          Made to Be Yours
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-[#796f64]">
          Every piece carries a story. Explore our thoughtfully selected
          jewellery collection or create something uniquely yours with Luunhy.
        </p>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-10 text-center">
          <p className="text-xs tracking-[0.3em] text-[#a88b5b]">EXPLORE</p>
          <h2 className="mt-3 font-serif text-4xl">Shop by Category</h2>
        </div>

        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {categories.map((category) => (
                <a href="#shop" key={category.id} className="group">              <div className="aspect-4/5 overflow-hidden bg-[#eee7dc]">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-4 text-center font-serif text-xl group-hover:text-[#a88b5b]">
                {category.name}
              </h3>
            </a>
          ))}
        </div>
      </section>

      {/* Products */}
      <section id="shop" className="bg-[#f3eee6] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col items-center justify-between gap-4 md:flex-row">
            <div>
              <p className="text-xs tracking-[0.3em] text-[#a88b5b]">CURATED FOR YOU</p>
              <h2 className="mt-3 font-serif text-4xl">Featured Pieces</h2>
            </div>
            <a href="#shop" className="border-b border-[#a88b5b] pb-1 text-xs tracking-[0.15em]">
              VIEW ALL COLLECTION
            </a>
          </div>

          <div className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-7">
            {products.map((product) => (
              <article key={product.id} className="group">
                <div className="relative aspect-4/5 overflow-hidden bg-white">
                  {product.tag && (
                    <span className="absolute left-3 top-3 z-10 bg-[#a88b5b] px-3 py-2 text-[9px] tracking-widest text-white">
                      {product.tag}
                    </span>
                  )}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-4 font-serif text-lg">{product.name}</h3>
                <p className="mt-2 text-sm text-[#a88b5b]">{product.price}</p>
                <a
                  href={`/products/${product.id}`}
                  className="mt-4 flex w-full items-center justify-center border border-[#c9b99e] py-3 text-[10px] tracking-[0.18em] transition hover:bg-[#a88b5b] hover:text-white"
                >
                  VIEW DETAILS
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Custom jewellery */}
      <section id="custom" className="grid bg-[#ded2c1] md:grid-cols-2">
        <div className="min-h-100">
          <img
            src="https://images.unsplash.com/photo-1603561596112-0a132b757442?w=1200&q=85"
            alt="Personalised jewellery"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center px-9 py-16 md:px-20">
          <p className="text-xs tracking-[0.3em] text-[#8d7148]">YOUR DESIGN, YOUR STORY</p>
          <h2 className="mt-5 font-serif text-4xl leading-tight md:text-5xl">
            Dream It.
            <br />
            We Create It.
          </h2>
          <p className="mt-6 text-sm leading-8 text-[#665b50]">
            Have a design in mind? Create a personalised jewellery piece
            that reflects your style. Choose your gemstone, metal, size and
            preferred design. Our team will help bring your idea to life.
          </p>
          <a
            href="#contact"
            className="mt-8 w-fit bg-[#a88b5b] px-8 py-4 text-xs tracking-[0.17em] text-white transition hover:bg-[#896d43]"
          >
            START YOUR CUSTOM DESIGN
          </a>
        </div>
      </section>

      {/* Why Luunhy */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <p className="text-xs tracking-[0.3em] text-[#a88b5b]">THE LUUNHY PROMISE</p>
          <h2 className="mt-3 font-serif text-4xl">The Beauty in Every Detail</h2>
        </div>
        <div className="mt-14 grid gap-10 text-center sm:grid-cols-2 md:grid-cols-4">
          {[
            ["✧", "Thoughtful Designs", "Pieces selected with attention to every detail."],
            ["◇", "Genuine Gemstones", "Discover beautiful gemstone details and quality."],
            ["♡", "Made for You", "Personalised jewellery designed around your vision."],
            ["♧", "Secure Shopping", "A convenient and secure shopping experience."],
          ].map(([icon, title, description]) => (
            <div key={title}>
              <span className="font-serif text-4xl text-[#b49562]">{icon}</span>
              <h3 className="mt-4 font-serif text-xl">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#796f64]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-[#f3eee6] px-6 py-20 text-center">
        <p className="text-xs tracking-[0.3em] text-[#a88b5b]">KIND WORDS</p>
        <h2 className="mt-3 font-serif text-4xl">Customer Stories</h2>
        <p className="mx-auto mt-8 max-w-xl font-serif text-2xl italic leading-relaxed text-[#665b50]">
          “Beautiful details, thoughtful designs and a piece that feels truly special.”
        </p>
        <p className="mt-5 text-xs tracking-[0.2em] text-[#a88b5b]">
          LUUNHY CUSTOMER
        </p>
      </section>

      {/* Newsletter */}
      <section className="px-6 py-20 text-center">
        <p className="text-xs tracking-[0.3em] text-[#a88b5b]">A LITTLE LUUNHY IN YOUR INBOX</p>
        <h2 className="mt-4 font-serif text-4xl">Stay in the Loop</h2>
        <p className="mt-4 text-sm text-[#796f64]">
          Discover new arrivals, collections and special updates.
        </p>
        <form className="mx-auto mt-8 flex max-w-lg border-b border-[#b9a88e]">
          <input
            type="email"
            placeholder="Enter your email address"
            className="min-w-0 flex-1 bg-transparent px-3 py-4 text-sm outline-none"
          />
          <button type="button" className="px-5 text-xs tracking-widest text-[#a88b5b]">
            SUBSCRIBE →
          </button>
        </form>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#30271f] px-6 py-14 text-[#f8f3eb]">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
          <div>
            <h2 className="font-serif text-3xl tracking-[0.15em]">LUUNHY.</h2>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[#c8bcae]">
              Jewellery made meaningful. Discover timeless elegance and
              personalised designs with Luunhy.
            </p>
          </div>
          <div>
            <h3 className="text-xs tracking-[0.2em] text-[#d2b47e]">QUICK LINKS</h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-[#c8bcae]">
              <a href="#shop">Shop Collection</a>
              <a href="#custom">Custom Jewellery</a>
              <a href="#about">Our Story</a>
              <a href="#contact">Contact Us</a>
            </div>
          </div>
          <div>
            <h3 className="text-xs tracking-[0.2em] text-[#d2b47e]">GET IN TOUCH</h3>
            <p className="mt-5 text-sm leading-8 text-[#c8bcae]">
              Sri Lanka<br />
              Email: hello@luunhy.com<br />
              Instagram: @luunhy
            </p>
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-7xl border-t border-white/15 pt-6 text-center text-xs text-[#b7aa9c]">
          © 2026 Luunhy Jewellery. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
