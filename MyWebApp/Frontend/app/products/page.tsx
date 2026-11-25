"use client";

import { useEffect, useMemo, useState } from "react";
import * as LucideIcons from "lucide-react";
import { loadSiteContent, type SiteContent } from "../../lib/site-content";
import SiteChrome from "../../components/SiteChrome";
import { readOrderCart, writeOrderCart, type OrderCart } from "../../lib/order-cart";

type Specification = { id: string; label: string; value: string; unit: string };
type Feature = { id: string; title: string; description: string; icon: string; value: string; valueType: string; displayType: string; unit: string; displayOrder: number };
type Faq = { id: string; question: string; answer: string };
type Product = {
  id: string;
  orchardContentItemId: string;
  code: string;
  name: string;
  description: string;
  summary: string;
  displayOrder: number;
  categoryId: string;
  categoryName: string;
  imageUrl: string;
  features: Feature[];
  specifications: Specification[];
  faqs: Faq[];
};
type Category = { id: string; name: string };

export default function ProductsPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<OrderCart>({});

  useEffect(() => {
    setCart(readOrderCart());
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const cms = await loadSiteContent();
        if (!active) return;

        setContent(cms);
        const response = await fetch("/api/products", {
          credentials: "same-origin",
          cache: "no-store"
        });
        if (!response.ok) throw new Error(cms.catalogLoadError);

        const payload = await response.json();
        const rows = Array.isArray(payload?.products) ? payload.products : [];
        const mapped: Product[] = rows.map((item: any) => ({
          id: item.id || item.orchardContentItemId,
          orchardContentItemId: item.orchardContentItemId || item.id,
          code: item.code || "",
          name: item.name || item.displayText || "",
          summary: item.summary || "",
          displayOrder: Number(item.displayOrder) || 0,
          description: item.description || item.summary || "",
          categoryId: item.categoryId || "",
          categoryName: item.categoryName || "",
          imageUrl: item.imageUrl || "",
          features: Array.isArray(item.features) ? item.features : [],
          specifications: Array.isArray(item.specifications) ? item.specifications : [],
          faqs: Array.isArray(item.faqs) ? item.faqs : []
        })).sort((a: Product, b: Product) => a.displayOrder - b.displayOrder);

        if (!active) return;
        setProducts(mapped);

        const unique = new Map<string, string>();
        for (const product of mapped) {
          if (product.categoryId && product.categoryName) {
            unique.set(product.categoryId, product.categoryName);
          }
        }
        setCategories(Array.from(unique, ([id, name]) => ({ id, name })));
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected]);

  function updateCart(productId: string, quantity: number) {
    setCart(current => {
      const next = { ...current };
      if (quantity <= 0) delete next[productId];
      else next[productId] = Math.min(1000, Math.floor(quantity));
      writeOrderCart(next);
      return next;
    });
  }

  function renderFeatureIcon(name: string, size = 16) {
    const key = name.trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join("");
    const Icon = (LucideIcons as unknown as Record<string, any>)[key] || LucideIcons.Sparkles;
    return <Icon size={size} aria-hidden="true"/>;
  }

  const shown = useMemo(() => products.filter(product =>
    (category === "all" || product.categoryId === category) &&
    [product.name, product.code, product.summary, product.description, product.categoryName]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  ), [products, category, search]);

  return (
    <SiteChrome content={content}>
    <main className="products-page" dir={content?.direction}>

      <section className="section products-section">
        <div className="container">
          <span className="eyebrow">{content?.catalogEyebrow || ""}</span>
          <h1 className="catalog-title">{content?.catalogTitle || ""}</h1>
          <p className="catalog-intro">{content?.catalogDescription || ""}</p>

          <div className="catalog-tools">
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={content?.catalogSearchPlaceholder || ""}
              aria-label={content?.catalogSearchPlaceholder || "Search products"}
              type="search"
            />
            <select aria-label={content?.catalogAllCategories || "Product category"} value={category} onChange={event => setCategory(event.target.value)}>
              <option value="all">{content?.catalogAllCategories || ""}</option>
              {categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="product-grid skeleton-grid" aria-label={content?.catalogLoading || "Loading products"} aria-busy="true">{Array.from({ length: 6 }, (_, index) => <article className="product-card skeleton-card" key={index}><span className="skeleton skeleton-media"/><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-line skeleton-title"/><span className="skeleton skeleton-line"/><span className="skeleton skeleton-line skeleton-medium"/></article>)}</div>
          ) : (
            <div className="product-grid">
              {shown.map((product, index) => (
                <article className="product-card" id={"product-" + product.id} key={product.id}>
                  <div className="product-card-media">{product.imageUrl ? <img className="catalog-image" src={product.imageUrl} alt={product.name} loading="lazy" /> : <div className="product-image-placeholder">◈</div>}<span className="product-card-badge">{product.categoryName || product.code}</span></div>
                  <div className="product-card-content"><span className="card-index">0{index + 1}</span>
                  <small className="eyebrow">{product.code}</small>
                  <h3>{product.name}</h3>
                  <p>{product.summary || product.description}</p>
                  {product.features.length > 0 && <div className="product-feature-chips">{product.features.slice(0,2).map(feature=><span key={feature.id}>{renderFeatureIcon(feature.icon,13)} {feature.title}: <b>{feature.value}{feature.unit ? " "+feature.unit : ""}</b></span>)}</div>}
                  <button type="button" className="text-link" aria-haspopup="dialog" onClick={() => setSelected(product)}>
                    {content?.catalogDetails || ""} ↗
                  </button>
                  <div className="catalog-cart-actions" aria-label="Product order quantity">
                    {(cart[product.orchardContentItemId] || 0) > 0 ? (
                      <>
                        <button type="button" aria-label="Decrease quantity" onClick={() => updateCart(product.orchardContentItemId, (cart[product.orchardContentItemId] || 0) - 1)}>−</button>
                        <output aria-live="polite">{cart[product.orchardContentItemId]}</output>
                        <button type="button" aria-label="Increase quantity" onClick={() => updateCart(product.orchardContentItemId, (cart[product.orchardContentItemId] || 0) + 1)}>+</button>
                        <button type="button" className="cart-remove" aria-label="Remove from cart" onClick={() => updateCart(product.orchardContentItemId, 0)}>×</button>
                      </>
                    ) : (
                      <button type="button" className="cart-add" onClick={() => updateCart(product.orchardContentItemId, 1)}>{content?.catalogOrderButton || "Add to order"}</button>
                    )}
                  </div></div>
                </article>
              ))}
            </div>
          )}

          {error && <div className="admin-alert error">{error}</div>}
          {!loading && !error && shown.length === 0 && (
            <div className="empty-state">{content?.catalogEmpty || ""}</div>
          )}
        </div>
      </section>

      {selected && (
        <div className="product-modal-backdrop" onClick={() => setSelected(null)}>
          <section className="product-modal" onClick={event => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            {selected.imageUrl && <div className="product-modal-image"><img src={selected.imageUrl} alt={selected.name}/></div>}
            <span className="eyebrow">{selected.categoryName}</span>
            <h2 id="product-modal-title">{selected.name}</h2>
            <p>{selected.description}</p>
            {selected.features.length > 0 && <><h3>{content?.catalogSpecifications || "ویژگی‌های محصول"}</h3><div className="product-detail-features">{selected.features.map(feature=><div className="product-detail-feature" key={feature.id}><span className="product-detail-feature-icon">{renderFeatureIcon(feature.icon,18)}</span><b>{feature.title}</b><span>{feature.valueType==="boolean"?(feature.value==="true"?"✓":"×"):feature.displayType==="stars"?"★".repeat(Math.max(0,Math.min(5,Number(feature.value)||0))):feature.value} {feature.unit}</span>{feature.description&&<small>{feature.description}</small>}{(feature.displayType==="progress"||feature.displayType==="percentage")&&<div className="feature-progress"><span style={{width:Math.max(0,Math.min(100,Number(feature.value)||0))+"%"}}/></div>}</div>)}</div></>}
            {selected.specifications.length > 0 && (
              <>
                <h3>{content?.catalogSpecifications || ""}</h3>
                <div className="spec-list">
                  {selected.specifications.map(specification => (
                    <div key={specification.id}>
                      <b>{specification.label}</b>
                      <span>{specification.value} {specification.unit}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
            {selected.faqs.length > 0 && (
              <>
                <h3>{content?.catalogFaq || ""}</h3>
                {selected.faqs.map(faq => (
                  <details key={faq.id}>
                    <summary>{faq.question}</summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </>
            )}
            <a className="btn btn-primary" href="/orders/" onClick={() => updateCart(selected.orchardContentItemId, Math.max(1, cart[selected.orchardContentItemId] || 0))}>{content?.catalogOrderButton || ""}</a>
          </section>
        </div>
      )}
    </main>
    </SiteChrome>
  );
}
