"use client";

import { useEffect, useMemo, useState } from "react";
import * as LucideIcons from "lucide-react";
import { loadSiteContent, type SiteContent } from "../../lib/site-content";
import SiteChrome from "../../components/SiteChrome";
import { readOrderCart, writeOrderCart, type OrderCart } from "../../lib/order-cart";

type Specification = { id: string; label: string; description?: string; icon?: string; value: string; valueType?: string; displayType?: string; unit: string };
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
  specifications: Specification[];
  faqs: Faq[];
};
type Category = { id: string; name: string };


function FeatureValue({ feature }: { feature: Specification }) {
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
                <article className="product-card product-card-modern catalog-product-card" id={"product-" + product.id} key={product.id}>
                  {product.imageUrl && <div className="catalog-product-media"><img className="catalog-image" src={product.imageUrl} alt={product.name} loading="lazy" />{product.code && <span className="catalog-product-code">{product.code}</span>}</div>}
                  {product.specifications.length > 0 && <div className="catalog-feature-preview">{product.specifications.slice(0,2).map(feature => <div key={feature.id}><b>{feature.label}</b><span>{feature.value} {feature.unit}</span></div>)}</div>}
                  <span className="card-index">0{index + 1}</span>
                  <small className="eyebrow">{product.categoryName}</small>
                  <h3>{product.name}</h3>
                  <p>{product.summary || product.description}</p>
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
                  </div>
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
            <span className="eyebrow">{selected.categoryName}</span>
            <h2 id="product-modal-title">{selected.name}</h2>
            <p>{selected.description}</p>
            {selected.specifications.length > 0 && (
              <>
                <h3>{content?.catalogSpecifications || ""}</h3>
                <div className="product-feature-detail-grid">
                  {selected.specifications.map(specification => (
                    <article className="product-feature-detail" key={specification.id}>
                      <b>{specification.label}</b>
                      {specification.description && <p>{specification.description}</p>}
                      <FeatureValue feature={specification}/>
                    </article>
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
