
"use client";

import { useEffect, useRef, useState } from "react";

type Category = {
  id: string;
  name: string;
  image: string;
};

export default function CategoryCarousel({
  categories,
}: {
  categories: Category[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  // Detect the card closest to the centre
  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    let animationFrame = 0;

    const updateCenterCard = () => {
      cancelAnimationFrame(animationFrame);

      animationFrame = requestAnimationFrame(() => {
        const containerCenter =
          container.getBoundingClientRect().left +
          container.clientWidth / 2;

        let closestIndex = 0;
        let closestDistance = Infinity;

        cardRefs.current.forEach((card, index) => {
          if (!card) return;

          const rect = card.getBoundingClientRect();
          const cardCenter = rect.left + rect.width / 2;
          const distance = Math.abs(containerCenter - cardCenter);

          if (distance < closestDistance) {
            closestDistance = distance;
            closestIndex = index;
          }
        });

        setActiveIndex(closestIndex);
      });
    };

    updateCenterCard();

    container.addEventListener("scroll", updateCenterCard, {
      passive: true,
    });

    window.addEventListener("resize", updateCenterCard);

    return () => {
      cancelAnimationFrame(animationFrame);
      container.removeEventListener("scroll", updateCenterCard);
      window.removeEventListener("resize", updateCenterCard);
    };
  }, [categories.length]);

  // Navigate to the selected category card
  const scrollToCard = (index: number) => {
    cardRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  if (categories.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-white/60">
        Collections will be available soon.
      </p>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[1500px]">

      {/* Horizontal Jewellery Carousel */}
      <div
        ref={containerRef}
        className="flex snap-x snap-mandatory items-center gap-5 overflow-x-auto overflow-y-hidden px-[calc(50%-105px)] py-16 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-8 md:px-[calc(50%-130px)]"
      >
        {categories.map((category, index) => {
          const isActive = activeIndex === index;

          return (
            <a
              key={category.id}
              ref={(element) => {
                cardRefs.current[index] = element;
              }}
              href="#shop"
              className={`group relative block h-[280px] w-[210px] shrink-0 snap-center overflow-hidden rounded-[22px] bg-transparent transition-all duration-500 ease-out will-change-transform md:h-[370px] md:w-[260px] ${
                isActive
                  ? "z-20 scale-110 opacity-100"
                  : "z-0 scale-[0.86] opacity-65"
              }`}
            >
              {/* Category Image */}
              <img
                src={category.image}
                alt={category.name}
                className="absolute inset-0 h-full w-full rounded-[22px] object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Elegant Image Overlay */}
              <div className="absolute inset-0 rounded-[22px] bg-gradient-to-t from-[#16060b]/85 via-transparent to-transparent" />

              {/* Category Information */}
              <div className="absolute inset-x-0 bottom-0 p-5 text-center">

                <div
                  className={`mx-auto mb-3 h-px bg-[#d6a0a5] transition-all duration-500 ${
                    isActive ? "w-12" : "w-7"
                  }`}
                />

                <h3 className="text-xs font-semibold tracking-[0.16em] text-white md:text-sm">
                  {category.name.toUpperCase()}
                </h3>

                <p
                  className={`mt-3 text-[9px] tracking-widest text-white/75 transition-opacity duration-300 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                >
                  EXPLORE COLLECTION ↗
                </p>

              </div>
            </a>
          );
        })}
      </div>

      {/* Carousel Navigation */}
      <div className="mt-2 flex items-center justify-center gap-5">

        {/* Previous */}
        <button
          type="button"
          onClick={() =>
            scrollToCard(Math.max(0, activeIndex - 1))
          }
          disabled={activeIndex === 0}
          aria-label="Previous collection"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition duration-300 hover:border-[#d6a0a5] hover:bg-[#a9475b] disabled:cursor-not-allowed disabled:opacity-30"
        >
          ←
        </button>

        {/* Current position */}
        <span className="min-w-[65px] text-center text-[10px] tracking-[0.2em] text-white/60">
          {String(activeIndex + 1).padStart(2, "0")}
          {" / "}
          {String(categories.length).padStart(2, "0")}
        </span>

        {/* Next */}
        <button
          type="button"
          onClick={() =>
            scrollToCard(
              Math.min(categories.length - 1, activeIndex + 1)
            )
          }
          disabled={activeIndex === categories.length - 1}
          aria-label="Next collection"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition duration-300 hover:border-[#d6a0a5] hover:bg-[#a9475b] disabled:cursor-not-allowed disabled:opacity-30"
        >
          →
        </button>

      </div>
    </div>
  );
}
