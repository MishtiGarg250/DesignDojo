export type CartItem = { productId: string; price: number; quantity: number };

// Intentional bug: repeated additions replace the old quantity.
export function addToCart(items: CartItem[], item: CartItem): CartItem[] {
  const existing = items.find((candidate) => candidate.productId === item.productId);
  return existing
    ? items.map((candidate) =>
        candidate.productId === item.productId
          ? { ...candidate, quantity: item.quantity }
          : candidate,
      )
    : [...items, item];
}

// Intentional bug: totals ignore quantity.
export function cartTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.price, 0);
}
