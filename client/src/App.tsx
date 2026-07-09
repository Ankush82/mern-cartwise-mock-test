import { useEffect, useState } from "react";
import { ProductList } from "./components/ProductList";
import { CartSidebar } from "./components/CartSidebar";
import { CartProvider } from "./context/CartContext";
import "./App.css";

function Shop() {
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/wishlist")
      .then((res) => res.json())
      .then((ids: string[]) => setWishlist(new Set(ids)))
      .catch(() => setWishlist(new Set()));
  }, []);

  return (
    <div className="shop">
      <ProductList wishlist={wishlist} />
      <CartSidebar />
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <div className="app">
        <header className="navbar">
          <h1>CartWise</h1>
        </header>
        <Shop />
      </div>
    </CartProvider>
  );
}

export default App;
