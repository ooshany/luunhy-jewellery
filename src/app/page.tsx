
const products = [
  {
    name: "The Solara Ring",
    category: "GOLD COLLECTION",
    price: "LKR 18,500",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800",
  },
  {
    name: "Pearl Elegance",
    category: "NECKLACES",
    price: "LKR 12,900",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800",
  },
  {
    name: "Golden Bloom",
    category: "EARRINGS",
    price: "LKR 9,500",
    image:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800",
  },
];

const categories = [
  { name: "Rings", image: "photo-1605100804763-247f67b3557e" },
  { name: "Necklaces", image: "photo-1599643478518-a784e5dc4c8f" },
  { name: "Earrings", image: "photo-1535632066927-ab7c9ab60908" },
  { name: "Gemstones", image: "photo-1617038220319-276d3cfab638" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf8f4] text-[#29251f]">
      {/* Announcement */}
      <div className="bg-[#29251f] px-4 py-2 text-center text-xs tracking-[2px] text-white">
        COMPLIMENTARY ISLANDWIDE DELIVERY ON ORDERS OVER LKR 15,000
      </div>

      {/* Header */}
      <header className="border-b border-[#e9e3d9] bg-[#faf8f4]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <nav className="hidden gap-8 text-xs tracking-[2px] md:flex">
            <a href="#collections" className="hover:text-[#a47d43]">SHOP</a>
            <a href="#custom" className="hover:text-[#a47d43]">CUSTOM DESIGN</a>
            <a href="#about" className="hover:text-[#a47d43]">OUR STORY</a>
          </nav>

          <a href="#" className="text-3xl font-serif tracking-[5px] md:absolute md:left-1/2 md:-translate-x-1/2">
            LUUNHY<span className="text-[#b18b50]">.</span>
          </a>

          <div className="flex items-center gap-5 text-xs tracking-widest">
            <a href="#" className="hidden sm:block">ACCOUNT</a>
            <a href="#" aria-label="Shopping bag">BAG (0)</a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-[570px] items-center overflow-hidden bg-[#ded4c4]">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(20,18,15,.72), rgba(20,18,15,.08)), url('https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=2000')",
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-8 py-24 text-white">
          <p className="mb-6 text-xs tracking-[5px]">THE ART OF PERSONAL LUXURY</p>
          <h1 className="max-w-2xl font-serif text-5xl leading-tight md:text-7xl">
            Jewellery that tells your story.
          </h1>
          <p className="mt-7 max-w-md text-sm leading-7 text-white/85">
            Discover timeless pieces and create jewellery that is uniquely yours.
            Made with meaning, designed to be treasured.
          </p>
          <a
            href="#collections"
            className="mt-9 inline-block border border-white px-9 py-4 text-xs tracking-[3px] transition hover:bg-white hover:text-[#29251f]"
          >
            EXPLORE COLLECTION
          </a>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="text-xs tracking-[4px] text-[#a47d43]">WELCOME TO LUUNHY</p>
        <h2 className="mt-5 font-serif text-3xl leading-relaxed md:text-4xl">
          More than jewellery. A reflection of you.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#777067]">
          From everyday elegance to meaningful one-of-a-kind creations,
          explore jewellery made to celebrate your individuality.
        </p>
      </section>

      {/* Categories */}
      <section id="collections" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-10 text-center">
          <p className="text-xs tracking-[4px] text-[#a47d43]">FIND YOUR STYLE</p>
          <h2 className="mt-3 font-serif text-4xl">Explore Collections</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((category) => (
            <a href="#products" key={category.name} className="group">
              <div
                className="aspect-[4/5] overflow-hidden bg-[#e9e2d8] bg-cover bg-center transition duration-500 group-hover:opacity-80"
                style={{
                  backgroundImage: `url(https://images.unsplash.com/${category.image}?w=700)`,
                }}
              />
              <h3 className="mt-4 text-center font-serif text-xl">
                {category.name}
              </h3>
              <p className="mt-2 text-center text-xs tracking-widest text-[#a47d43]">
                DISCOVER
              </p>
            </a>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="bg-[#f0ece5] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[4px] text-[#a47d43]">HANDPICKED FOR YOU</p>
              <h2 className="mt-3 font-serif text-4xl">Featured Pieces</h2>
            </div>
            <a href="#collections" className="border-b border-[#a47d43] pb-2 text-xs tracking-widest">
              VIEW ALL
            </a>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            {products.map((product) => (
              <article key={product.name}>
                <div
                  className="aspect-[4/5] bg-[#e4ded4] bg-cover bg-center"
                  style={{ backgroundImage: `url(${product.image})` }}
                />
                <p className="mt-5 text-[10px] tracking-[3px] text-[#a47d43]">
                  {product.category}
                </p>
                <h3 className="mt-2 font-serif text-2xl">{product.name}</h3>
                <p className="mt-2 text-sm">{product.price}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Custom Jewellery */}
      <section id="custom" className="grid md:grid-cols-2">
        <div
          className="min-h-[400px] bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1000')",
          }}
        />
        <div className="flex flex-col justify-center bg-[#29251f] px-10 py-20 text-white md:px-20">
          <p className="text-xs tracking-[4px] text-[#c5a36c]">MADE JUST FOR YOU</p>
          <h2 className="mt-6 font-serif text-4xl leading-tight md:text-5xl">
            Dream it. Design it. Wear it.
          </h2>
          <p className="mt-6 text-sm leading-8 text-white/70">
            Have a design in mind? Bring your ideas to life with personalised
            jewellery created around your style, gemstone and budget.
          </p>
          <a
            href="#contact"
            className="mt-9 w-fit border border-[#c5a36c] px-8 py-4 text-xs tracking-[3px] transition hover:bg-[#c5a36c] hover:text-[#29251f]"
          >
            CREATE YOUR OWN
          </a>
        </div>
      </section>

      {/* Trust */}
      <section id="about" className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 text-center sm:grid-cols-3">
        <div>
          <h3 className="font-serif text-xl">Thoughtful Craftsmanship</h3>
          <p className="mt-3 text-sm text-[#777067]">Designed with attention to every detail.</p>
        </div>
        <div>
          <h3 className="font-serif text-xl">Genuine Gemstones</h3>
          <p className="mt-3 text-sm text-[#777067]">Discover beautiful gemstone details.</p>
        </div>
        <div>
          <h3 className="font-serif text-xl">Made for You</h3>
          <p className="mt-3 text-sm text-[#777067]">Personalised designs that feel special.</p>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#29251f] px-6 py-14 text-center text-white">
        <h2 className="font-serif text-3xl tracking-[5px]">LUUNHY.</h2>
        <p className="mt-5 text-xs tracking-[3px] text-white/60">
          JEWELLERY THAT TELLS YOUR STORY
        </p>
        <div className="mt-8 flex justify-center gap-8 text-xs tracking-widest">
          <a href="#collections">SHOP</a>
          <a href="#custom">CUSTOM DESIGN</a>
          <a href="mailto:hello@luunhy.com">CONTACT</a>
        </div>
        <p className="mt-12 text-xs text-white/40">
          © 2026 LUUNHY JEWELLERY. ALL RIGHTS RESERVED.
        </p>
      </footer>
    </main>
  );
}
