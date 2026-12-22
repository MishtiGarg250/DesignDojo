import { useState } from "react";
import { addToCart, cartTotal, type CartItem } from "./cart";
export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);

  return (
    <main>
      <h1>Mini Shop</h1>
      <button
        onClick={() =>
          setCart((items) =>
            addToCart(items, { productId: "book-1", price: 12, quantity: 1 }),
          )
        }
      >
        Add book
      </button>
      <p>Cart total: ${cartTotal(cart)}</p>
    </main>
  );
}
