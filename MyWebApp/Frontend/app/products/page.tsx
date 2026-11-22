"use client";
import { useEffect, useMemo, useState } from "react";
import { loadSiteContent, type SiteContent } from "../../lib/site-content";

type Specification = { id: string; label: string; value: string; unit: string };
type Faq = { id: string; question: string; answer: string };
type Product = {
  id: string; code: string; name: string; description: string; summary: string; displayOrder: number;
  categoryId: string; categoryName: string; imageUrl: string;
  specifications: Specification[]; faqs: Faq[];
};
type Category = { id: string; name: string };

const text = (value: any) => typeof value === "string" ? value : typeof value?.text === "string" ? value.text : "";

export default function ProductsPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const culture = content?.culture || "fa";
  const rtl = culture !== "en";

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cms = await loadSiteContent();
        if (!active) return;
        setContent(cms);
        document.documentElement.lang = cms.culture;
        document.documentElement.dir = cms.culture === "en" ? "ltr" : "rtl";
        const query = `query ProductCatalog($culture: String!) {
          product(where: { localization: { culture: $culture } }) {
            contentItemId displayText summary description displayOrder
            primaryImage { files { url } }
            category { contentItems { ... on ProductCategory { contentItemId displayText description } } }
            specifications { contentItems { ... on ProductSpecification { contentItemId displayText label value unit displayOrder } } }
            faqs { contentItems { ... on ProductFaq { contentItemId displayText question answer displayOrder } } }
          }
        }`;
        const response = await fetch("/api/graphql", {
          method: "POST", credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, variables: { culture: cms.culture } })
        });
        if (!response.ok) throw new Error(`دریافت کاتالوگ ناموفق بود (HTTP ${response.status}).`);
        const payload = await response.json();
        if (payload?.errors?.length) throw new Error(payload.errors.map((x: any) => x.message).join("; "));
        const rows = payload?.data?.product || [];
        const mapped: Product[] = rows.map((item: any) => {
          const cat = item.category?.contentItems?.[0];
          return {
            id: item.contentItemId,
            code: "",
            name: item.displayText || "",
            summary: text(item.summary),
            displayOrder: Number(text(item.displayOrder)) || 0,
            description: text(item.description) || text(item.summary),
            categoryId: cat?.contentItemId || "",
            categoryName: cat?.displayText || text(cat?.description),
            imageUrl: item.primaryImage?.files?.[0]?.url || "",
            specifications: (item.specifications?.contentItems || [])
              .map((x: any) => ({ id: x.contentItemId, label: text(x.label), value: text(x.value), unit: text(x.unit), order: Number(text(x.displayOrder)) || 0 }))
              .sort((a: any, b: any) => a.order - b.order),
            faqs: (item.faqs?.contentItems || [])
              .map((x: any) => ({ id: x.contentItemId, question: text(x.question), answer: text(x.answer), order: Number(text(x.displayOrder)) || 0 }))
              .sort((a: any, b: any) => a.order - b.order)
          };
        }).sort((a: Product, b: Product) => a.displayOrder - b.displayOrder);
        if (!active) return;
        setProducts(mapped);
        const unique = new Map<string, string>();
        for (const p of mapped) if (p.categoryId && p.categoryName) unique.set(p.categoryId, p.categoryName);
        setCategories(Array.from(unique, ([id, name]) => ({ id, name })));
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "خطا در دریافت محتوای سایت.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const shown = useMemo(() => products.filter(p =>
    (category === "all" || p.categoryId === category) &&
    [p.name, p.code, p.summary, p.description, p.categoryName].join(" ").toLowerCase().includes(search.toLowerCase())
  ), [products, category, search]);

  const switchCulture = () => {
    const target = culture === "fa" ? "en" : culture === "en" ? "ar" : "fa";
    window.location.href = `/RedirectToLocalizedContent?targetculture=${encodeURIComponent(target)}&contentItemUrl=%2Fproducts%2F`;
  };

  return <main className="products-page" dir={rtl ? "rtl" : "ltr"}>
    <header className="main-header"><div className="container nav-inner">
      <a className="brand" href="/"><span className="brand-mark">N</span><span>{content?.brandName || ""}</span></a>
      <div className="nav-actions"><button className="language" onClick={switchCulture}>{culture === "fa" ? "EN" : culture === "en" ? "AR" : "فا"}</button><a className="login-link" href="/">{content?.navHome || ""}</a></div>
    </div></header>
    <section className="section products-section"><div className="container">
      <span className="eyebrow">{content?.catalogEyebrow || ""}</span>
      <h1 className="catalog-title">{content?.catalogTitle || ""}</h1>
      <p className="catalog-intro">{content?.catalogDescription || ""}</p>
      <div className="catalog-tools">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder={content?.catalogSearchPlaceholder || ""}/>
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="all">{content?.catalogAllCategories || ""}</option>
          {categories.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      {loading ? <div className="empty-state">{content?.catalogLoading || "..."}</div> :
        <div className="product-grid">{shown.map((p, i) => <article className="product-card" id={"product-" + p.id} key={p.id}>
          {p.imageUrl ? <img className="catalog-image" src={p.imageUrl} alt={p.name}/> : <div className="product-icon">◈</div>}
          <span className="card-index">0{i + 1}</span><small className="eyebrow">{p.categoryName}</small>
          <h3>{p.name}</h3><p>{p.summary || p.description}</p>
          <button className="text-link" onClick={() => setSelected(p)}>{content?.catalogDetails || ""} ↗</button>
        </article>)}</div>}
      {error && <div className="admin-alert error">{error}</div>}
      {!loading && !error && shown.length === 0 && <div className="empty-state">{content?.catalogEmpty || ""}</div>}
    </div></section>
    {selected && <div className="product-modal-backdrop" onClick={() => setSelected(null)}>
      <section className="product-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={() => setSelected(null)}>×</button>
        <span className="eyebrow">{selected.categoryName}</span><h2>{selected.name}</h2><p>{selected.description}</p>
        {selected.specifications.length > 0 && <><h3>{content?.catalogSpecifications || ""}</h3><div className="spec-list">
          {selected.specifications.map(s => <div key={s.id}><b>{s.label}</b><span>{s.value} {s.unit}</span></div>)}
        </div></>}
        {selected.faqs.length > 0 && <><h3>{content?.catalogFaq || ""}</h3>{selected.faqs.map(f => <details key={f.id}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</>}
        <a className="btn btn-primary" href="/orders/">{content?.catalogOrderButton || ""}</a>
      </section>
    </div>}
  </main>;
}
