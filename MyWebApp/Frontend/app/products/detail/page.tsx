"use client";

import { useEffect, useMemo, useState } from "react";
import * as LucideIcons from "lucide-react";
import { loadSiteContent, type SiteContent } from "../../../lib/site-content";
import { readOrderCart, writeOrderCart, type OrderCart } from "../../../lib/order-cart";
import SiteChrome from "../../../components/SiteChrome";

type Specification = { id: string; label: string; description?: string; icon?: string; value: string; valueType?: string; displayType?: string; unit: string };
type Faq = { id: string; question: string; answer: string };
type Product = {
  id: string; orchardContentItemId: string; code: string; name: string; description: string; summary: string;
  categoryId: string; categoryName: string; imageUrl: string; specifications: Specification[]; faqs: Faq[];
};

function SpecificationValue({ feature }: { feature: Specification }) {
  const numeric = Number(feature.value);
  const validNumber = Number.isFinite(numeric);
  const display = (feature.displayType || "normal").toLowerCase();
  const raw = (feature.icon || "").trim();
  const iconName = raw.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  const Icon = (LucideIcons as unknown as Record<string, any>)[iconName] || LucideIcons.Sparkles;
  const booleanValue = ["true","1","yes","بله"].includes(String(feature.value).toLowerCase());
  if (display === "stars") return <div className="feature-stars" aria-label={feature.value + " / 5"}>{"★".repeat(Math.max(0,Math.min(5,validNumber?Math.round(numeric):0))) + "☆".repeat(Math.max(0,5-Math.min(5,validNumber?Math.round(numeric):0)))}</div>;
  if (display === "percentage" || display === "progress") {
    const amount = Math.max(0,Math.min(100,validNumber?numeric:0));
    return <div className="feature-progress"><div className="feature-progress-label"><b>{feature.value}{display==="percentage"?"%":""}</b><span>{feature.unit}</span></div><span className="feature-progress-track"><i style={{width:amount+"%"}}/></span></div>;
  }
  return <div className="feature-normal"><Icon size={18}/><span>{feature.valueType==="boolean"?(booleanValue?"✓":"—"):feature.value} {feature.unit}</span></div>;
}

export default function ProductDetailPage() {
  const [productId, setProductId] = useState("");
  useEffect(() => { setProductId(new URLSearchParams(window.location.search).get("id") || ""); }, []);
  const [content, setContent] = useState<SiteContent | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<OrderCart>({});

  useEffect(() => { setCart(readOrderCart()); }, []);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    (async () => {
      try {
        const [cms, response] = await Promise.all([
          loadSiteContent(),
          fetch("/api/products", { credentials: "same-origin", cache: "no-store" })
        ]);
        if (!response.ok) throw new Error(cms.catalogLoadError || "دریافت اطلاعات محصول ناموفق بود.");
        const payload = await response.json();
        const rows = Array.isArray(payload?.products) ? payload.products : [];
        const match = rows.find((item: any) => String(item.id || item.orchardContentItemId) === productId || String(item.orchardContentItemId || item.id) === productId);
        if (!match) throw new Error("محصول موردنظر پیدا نشد.");
        if (!active) return;
        setContent(cms);
        setProduct({
          id: match.id || match.orchardContentItemId,
          orchardContentItemId: match.orchardContentItemId || match.id,
          code: match.code || "",
          name: match.name || match.displayText || "",
          summary: match.summary || "",
          description: match.description || match.summary || "",
          categoryId: match.categoryId || "",
          categoryName: match.categoryName || "",
          imageUrl: match.imageUrl || "",
          specifications: Array.isArray(match.specifications) ? match.specifications : [],
          faqs: Array.isArray(match.faqs) ? match.faqs : []
        });
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "خطا در دریافت محصول");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [productId]);

  const quantity = product ? cart[product.orchardContentItemId] || 0 : 0;
  const labels = useMemo(() => {
    const fa = (content?.cultureTag || "fa-IR").toLowerCase().startsWith("fa");
    return {
      back: fa ? "بازگشت به محصولات" : "Back to products",
      code: fa ? "کد محصول" : "Product code",
      overview: fa ? "معرفی محصول" : "Overview",
      specifications: content?.catalogSpecifications || (fa ? "مشخصات فنی" : "Specifications"),
      faq: content?.catalogFaq || (fa ? "پرسش‌های متداول" : "Frequently asked questions"),
      order: content?.catalogOrderButton || (fa ? "افزودن به سفارش" : "Add to order"),
      added: fa ? "در سبد سفارش" : "In your order",
      notFound: fa ? "محصول موردنظر پیدا نشد." : "Product not found."
    };
  }, [content]);

  function updateCart(nextQuantity: number) {
    if (!product) return;
    setCart(current => {
      const next = { ...current };
      if (nextQuantity <= 0) delete next[product.orchardContentItemId];
      else next[product.orchardContentItemId] = Math.min(1000, Math.floor(nextQuantity));
      writeOrderCart(next);
      return next;
    });
  }

  return <SiteChrome content={content}>
    <main className="product-detail-page" dir={content?.direction}>
      <div className="container">
        <nav className="product-breadcrumbs"><a href="/">{content?.navHome || "خانه"}</a><span>›</span><a href="/products/">{labels.back}</a>{product && <><span>›</span><span>{product.name}</span></>}</nav>
        {loading ? <div className="product-detail-loading"><span className="skeleton skeleton-media"/><div><span className="skeleton skeleton-title"/><span className="skeleton skeleton-line"/></div></div>
        : error || !product ? <div className="empty-state">{error || labels.notFound}<p><a className="btn btn-primary" href="/products/">{labels.back}</a></p></div>
        : <>
          <section className="product-detail-overview">
            <div className="product-detail-gallery">
              {product.imageUrl ? <img src={product.imageUrl} alt={product.name}/> : <div className="product-detail-placeholder"><LucideIcons.PackageOpen size={64}/></div>}
              {product.code && <span className="product-detail-code">{labels.code}: {product.code}</span>}
            </div>
            <div className="product-purchase-panel">
              {product.categoryName && <span className="eyebrow">{product.categoryName}</span>}
              <h1>{product.name}</h1>
              {product.summary && <p className="product-detail-summary">{product.summary}</p>}
              <div className="product-purchase-divider"/>
              {product.specifications.slice(0,4).length > 0 && <div className="product-key-specs">{product.specifications.slice(0,4).map(spec=><div key={spec.id}><span>{spec.label}</span><b>{spec.value} {spec.unit}</b></div>)}</div>}
              <div className="product-purchase-actions">
                <button type="button" className="btn btn-primary" onClick={()=>updateCart(Math.max(1,quantity))}>{quantity > 0 ? labels.added : labels.order}</button>
                {quantity > 0 && <div className="product-quantity-control"><button type="button" onClick={()=>updateCart(quantity-1)} aria-label="Decrease quantity">−</button><output>{quantity}</output><button type="button" onClick={()=>updateCart(quantity+1)} aria-label="Increase quantity">+</button></div>}
                <a className="product-order-link" href="/orders/">{content?.ordersTitle || (content?.cultureTag?.startsWith("fa") ? "ثبت سفارش" : "Continue to order")} ←</a>
              </div>
              <div className="product-trust-note"><LucideIcons.ShieldCheck size={18}/><span>{content?.cultureTag?.startsWith("fa") ? "اطلاعات و مشخصات محصول از سامانه رسمی دریافت شده است." : "Product information is provided by our official catalog."}</span></div>
            </div>
          </section>
          <section className="product-detail-description"><span className="eyebrow">{labels.overview}</span><h2>{product.name}</h2><p>{product.description || product.summary}</p></section>
          {product.specifications.length > 0 && <section className="product-detail-specifications"><div className="section-heading"><div><span className="eyebrow">{labels.specifications}</span><h2>{labels.specifications}</h2></div></div><div className="product-specification-table">{product.specifications.map(spec=><article key={spec.id}><div><b>{spec.label}</b>{spec.description && <small>{spec.description}</small>}</div><SpecificationValue feature={spec}/></article>)}</div></section>}
          {product.faqs.length > 0 && <section className="product-detail-faq"><div className="section-heading"><div><span className="eyebrow">{labels.faq}</span><h2>{labels.faq}</h2></div></div><div className="faq-list">{product.faqs.map(faq=><details className="faq-item" key={faq.id}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>}
        </>}
      </div>
    </main>
  </SiteChrome>;
}
