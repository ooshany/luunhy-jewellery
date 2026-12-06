
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type CartContextType = {
  cartItems: CartItem[];
  buyNowItem: CartItem | null;
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  buyNow: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("luunhy-cart");

      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch {
      console.error("Could not load saved cart.");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("luunhy-cart", JSON.stringify(cartItems));
    }
  }, [cartItems, loaded]);

  const addToCart = (item: Omit<CartItem, "quantity">) => {
    setBuyNowItem(null);

    setCartItems((previous) => {
      const existing = previous.find((product) => product.id === item.id);

      if (existing) {
        return previous.map((product) =>
          product.id === item.id
            ? { ...product, quantity: product.quantity + 1 }
            : product
        );
      }

      return [...previous, { ...item, quantity: 1 }];
    });
  };

  const buyNow = (item: Omit<CartItem, "quantity">) => {
    setBuyNowItem({
      ...item,
      quantity: 1,
    });
  };

  const removeFromCart = (id: string) => {
    setCartItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return;

    setCartItems((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setBuyNowItem(null);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        buyNowItem,
        addToCart,
        buyNow,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
