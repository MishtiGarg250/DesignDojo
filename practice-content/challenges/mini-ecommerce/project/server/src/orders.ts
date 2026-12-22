export type OrderItem = { price: number; quantity: number };
// Intentional bug: no quantity validation; malformed input can produce NaN or negative totals.
export function createOrder(items: OrderItem[]) {
  return {
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    itemCount: items.length,
  };
}
