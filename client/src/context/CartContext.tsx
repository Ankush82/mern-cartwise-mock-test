import { createContext, useCallback, useContext, useMemo, useReducer, useState, type ReactNode } from "react";
import type { CartItem } from "../types/shop";

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: "ADD_ITEM"; item: CartItem }
  | { type: "REMOVE_ITEM"; productId: string };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((i) => i.productId === action.item.productId);
      const items = existing
        ? state.items.map((i) =>
            i.productId === action.item.productId ? { ...i, qty: i.qty + action.item.qty } : i,
          )
        : [...state.items, action.item];
      return { items };
    }
    case "REMOVE_ITEM":
      return { items: state.items.filter((i) => i.productId !== action.productId) };
    default:
      return state;
  }
}

interface CartContextValue {
  items: CartItem[];
  subtotal: number;
  discount: number;
  setDiscount: (discount: number) => void;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const [discount, setDiscount] = useState(0);

  const addItem = useCallback((item: CartItem) => dispatch({ type: "ADD_ITEM", item }), []);
  const removeItem = useCallback((productId: string) => dispatch({ type: "REMOVE_ITEM", productId }), []);
  const subtotal = useMemo(
    () => state.items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [state.items],
  );

  const value: CartContextValue = { items: state.items, subtotal, discount, setDiscount, addItem, removeItem };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
