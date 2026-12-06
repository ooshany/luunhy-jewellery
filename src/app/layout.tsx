
import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { CartProvider } from "../context/CartContext";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Luunhy Jewellery | Elegance in Every Detail",
  description:
    "Discover elegant jewellery and beautiful gemstones at Luunhy Jewellery. Explore our collection of rings, necklaces, earrings, bracelets and custom jewellery.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="en" className="min-h-full">
      <body className={`${manrope.className} m-0 min-h-screen p-0`}>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
