"use client";

import { FormEvent, useEffect, useState } from "react";
import { loadSiteContent, type SiteContent } from "../../lib/site-content";
import { readOrderCart, writeOrderCart, type OrderCart } from "../../lib/order-cart";
import SiteChrome from "../../components/SiteChrome";

type Product = {
  id: string;
  orchardContentItemId: string;
  name: string;
  code: string;
  unitPrice?: number | null;
  currencyCode?: string;
};

export default function OrdersPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [quantities, setQuantities] = useState<OrderCart>({});
  const [note, setNote] = useState("");
  const [captcha, setCaptcha] = useState({ token: "", question: "" });
  const [answer, setAnswer] = useState("");
  const [eligibility, setEligibility] = useState({ canOrder: true, remainingSeconds: 0 });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [productResponse, eligibilityResponse, captchaResponse] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/orders/eligibility", { credentials: "include" }),
        fetch("/api/captcha")
      ]);
      if (!productResponse.ok) throw new Error("دریافت فهرست محصولات ناموفق بود.");
      const productPayload = await productResponse.json();
      const rows = Array.isArray(productPayload) ? productPayload : (productPayload?.products || []);
      const mapped: Product[] = rows.map((item: any) => ({
        id: item.id || item.orchardContentItemId,
        orchardContentItemId: item.orchardContentItemId || item.id,
        name: item.name || item.displayText || "",
        code: item.code || "",
        unitPrice: item.unitPrice ?? null,
        currencyCode: item.currencyCode || ""
      })).filter((item: Product) => item.orchardContentItemId);
      setProducts(mapped);
      if (eligibilityResponse.ok) setEligibility(await eligibilityResponse.json());
      if (captchaResponse.ok) setCaptcha(await captchaResponse.json());

      const savedCart = readOrderCart();
      const availableIds = new Set(mapped.map(item => item.orchardContentItemId));
      const validCart = Object.fromEntries(Object.entries(savedCart).filter(([id]) => availableIds.has(id)));
      setQuantities(validCart);
      writeOrderCart(validCart);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSiteContent()
      .then(setContent)
      .catch(cause => setError(cause instanceof Error ? cause.message : "دریافت محتوای صفحه ناموفق بود."));
    load().catch(cause => setError(cause instanceof Error ? cause.message : "بارگذاری اطلاعات سفارش ناموفق بود."));
  }, []);

  function updateQuantity(productId: string, quantity: number) {
    setQuantities(current => {
      const next = { ...current };
      if (quantity <= 0) delete next[productId];
      else next[productId] = Math.min(1000, Math.floor(quantity));
      writeOrderCart(next);
      return next;
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const items = Object.entries(quantities)
      .filter(([, quantity]) => quantity > 0)
      .map(([id, quantity]) => ({ orchardContentItemId: id, quantity }));

    if (!items.length) {
      setError(content?.ordersSelectAtLeastOne || "سبد سفارش خالی است.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          customerNote: note,
          captchaToken: captcha.token,
          captchaAnswer: answer
        })
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "ثبت سفارش انجام نشد.");

      setMessage("سفارش شما با شماره " + result.orderNumber + " ثبت شد.");
      setQuantities({});
      writeOrderCart({});
      setNote("");
      setAnswer("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "خطا در ثبت سفارش.");
      const captchaResponse = await fetch("/api/captcha");
      if (captchaResponse.ok) setCaptcha(await captchaResponse.json());
    } finally {
      setBusy(false);
    }
  }

  const waitMessage = (content?.ordersWaitMessage || "").replace(
    "{minutes}",
    String(Math.ceil(eligibility.remainingSeconds / 60))
  );
  const cartProducts = products.filter(product => (quantities[product.orchardContentItemId] || 0) > 0);

  return (
    <SiteChrome content={content}>
      <main className="account-page" dir={content?.direction}>
        <div className="container account-layout">
          <div className="account-heading">
            <span className="eyebrow">{content?.ordersEyebrow || ""}</span>
            <h1>{content?.ordersTitle || ""}</h1>
            <p>{content?.ordersDescription || ""}</p>
          </div>

          {error && <div className="admin-alert error" role="alert">{error}</div>}
          {message && <div className="admin-alert success" role="status">{message}</div>}
          {!eligibility.canOrder && <div className="admin-alert error">{waitMessage}</div>}

          <form className="account-panel" onSubmit={submit}>
            <div className="panel-heading order-cart-heading">
              <h2>{content?.ordersTitle || "سبد سفارش"}</h2>
              <a className="text-link" href="/products/">{content?.catalogTitle || "مشاهده محصولات"} ↗</a>
            </div>

            <div className="order-product-list" aria-busy={loading}>
              {loading ? (
                Array.from({ length: 3 }, (_, index) => (
                  <div className="order-product-row skeleton-order-row" key={index}>
                    <div><span className="skeleton skeleton-line skeleton-medium" /><span className="skeleton skeleton-line skeleton-short" /></div>
                    <span className="skeleton skeleton-quantity" />
                  </div>
                ))
              ) : cartProducts.length ? (
                cartProducts.map(product => {
                  const quantity = quantities[product.orchardContentItemId] || 0;
                  return (
                    <div className="order-product-row order-cart-row" key={product.orchardContentItemId}>
                      <div className="order-cart-product">
                        <b>{product.name}</b>
                        <small>{product.code}</small>
                      </div>
                      <div className="order-cart-controls">
                        <span className="order-quantity-label">{content?.ordersQuantity || "تعداد"}</span>
                        <button type="button" aria-label="Decrease quantity" disabled={busy} onClick={() => updateQuantity(product.orchardContentItemId, quantity - 1)}>−</button>
                        <input
                          aria-label={(content?.ordersQuantity || "Quantity") + " " + product.name}
                          type="number"
                          min="1"
                          max="1000"
                          value={quantity}
                          disabled={busy}
                          onChange={event => updateQuantity(product.orchardContentItemId, Math.max(0, Number(event.target.value) || 0))}
                        />
                        <button type="button" aria-label="Increase quantity" disabled={busy || quantity >= 1000} onClick={() => updateQuantity(product.orchardContentItemId, quantity + 1)}>+</button>
                        <button type="button" className="order-cart-remove" aria-label="Remove product from cart" disabled={busy} onClick={() => updateQuantity(product.orchardContentItemId, 0)}>×</button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="empty-state order-cart-empty">
                  <p>{content?.ordersSelectAtLeastOne || "سبد سفارش شما خالی است."}</p>
                  <a className="btn btn-primary" href="/products/">{content?.catalogTitle || "مشاهده محصولات"}</a>
                </div>
              )}
            </div>

            <label className="admin-field">
              {content?.ordersNote || ""}
              <textarea rows={4} maxLength={3000} value={note} onChange={event => setNote(event.target.value)} />
            </label>

            <div className="captcha-row">
              <div>
                <b>{captcha.question || content?.ordersLoadingProducts || "..."}</b>
                <small>{content?.ordersCaptchaHint || ""}</small>
              </div>
              <input
                value={answer}
                onChange={event => setAnswer(event.target.value)}
                placeholder={content?.ordersCaptchaAnswerPlaceholder || ""}
                required
              />
              <button type="button" className="table-action" onClick={() => fetch("/api/captcha").then(response => response.json()).then(setCaptcha)}>
                {content?.ordersCaptchaRefresh || ""}
              </button>
            </div>

            <button className="btn btn-primary" disabled={busy || loading || !eligibility.canOrder || cartProducts.length === 0}>
              {busy ? content?.ordersSubmitting : content?.ordersSubmit}
            </button>
          </form>
        </div>
      </main>
    </SiteChrome>
  );
}
