export type OrderCart = Record<string, number>;

export const ORDER_CART_STORAGE_KEY = "mywebapp.order-cart.v1";

export function readOrderCart(): OrderCart {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ORDER_CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([id, quantity]) => id.trim().length > 0 && Number.isInteger(quantity) && Number(quantity) > 0 && Number(quantity) <= 1000)
        .map(([id, quantity]) => [id, Number(quantity)])
    );
  } catch {
    return {};
  }
}

export function writeOrderCart(cart: OrderCart): void {
  if (typeof window === "undefined") return;
  try {
    const valid = Object.fromEntries(
      Object.entries(cart).filter(([id, quantity]) =>
        id.trim().length > 0 && Number.isInteger(quantity) && quantity > 0 && quantity <= 1000
      )
    );
    if (Object.keys(valid).length) window.localStorage.setItem(ORDER_CART_STORAGE_KEY, JSON.stringify(valid));
    else window.localStorage.removeItem(ORDER_CART_STORAGE_KEY);
  } catch {
    // Storage can be unavailable in private browsing or restricted environments.
  }
}
