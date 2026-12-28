import type { CSSProperties } from "react";
import type { CmsItem } from "../../lib/homepage-types";
import { field, media } from "../../lib/homepage-content";
import type { OrderCart } from "../../lib/order-cart";

type Props = {
  section: CmsItem;
  items: CmsItem[];
  productActiveIndex: number;
  prefersReducedMotion: boolean;
  rtl: boolean;
  orderCart: OrderCart;
  updateOrderCart: (productId: string, quantity: number) => void;
  jumpToSequence: (section: "products" | "gallery", index: number) => void;
  read: (name: string, fallback?: string) => string;
};

export default function HomepageProductsSection({
  section, items, productActiveIndex, prefersReducedMotion, rtl, orderCart,
  updateOrderCart, jumpToSequence, read
}: Props) {
  const fields = section.fields || {};
  const count = items.length;
  const activeProduct = items[productActiveIndex] || items[0];
  const activeFields = activeProduct?.fields || {};
  const activeGroup = field(activeFields.ProductGroup) || field(activeFields.GroupName) || field(activeFields.CategoryName) || field(activeFields.Category) || field(activeFields.Group) || read("Products", rtl ? "محصولات" : "Products");

  return (
    <section id="products" className="section products-cinema-section" key={section.id} data-gsap-sequence="products" data-sequence-count={Math.max(1, count)} style={{ "--sequence-count": Math.max(1, count) } as CSSProperties}>
      <div className="products-cinema-stage">
        <header className="products-cinema-heading"><div><span className="eyebrow">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p></div><a className="text-link" href="/products/">{read("More")} <span>←</span></a></header>
        {count > 0 ? <div className="products-cinema-scenes">{items.map((product, index) => {
          const values = product.fields || {};
          const image = media(values.PrimaryImage || values.Image || values.FeaturedImage);
          const title = product.displayText || field(values.Title);
          const inactive = !prefersReducedMotion && index !== productActiveIndex;
          return <article className={"product-cinema-scene " + (index === productActiveIndex ? "is-current" : "")} key={product.id} data-scene-index={index} aria-hidden={inactive} inert={inactive}>
            <div className="product-cinema-backdrop">{image ? <img src={image} alt="" loading={index < 2 ? "eager" : "lazy"}/> : <div className="product-cinema-placeholder"/>}</div><div className="product-cinema-shade"/>
            <div className="product-cinema-topline"><span>{String(index + 1).padStart(2, "0")} <i/> {String(count).padStart(2, "0")}</span><span>{rtl ? "مجموعه محصولات" : "PRODUCT COLLECTION"}</span></div>
            <div className="product-cinema-copy"><span className="eyebrow light">{field(values.Badge) || (rtl ? "محصول منتخب" : "FEATURED PRODUCT")}</span><h3>{title}</h3><p>{field(values.Summary) || field(values.Description)}</p>
              {Array.isArray(product.specifications) && product.specifications.length > 0 && <div className="product-cinema-specs">{product.specifications.slice(0, 3).map((feature: any) => <span key={feature.id}><b>{feature.label}</b>{feature.value} {feature.unit}</span>)}</div>}
              <div className="product-cinema-actions"><a className="btn btn-primary" href={"/products/detail/?id=" + encodeURIComponent(product.id)}>{read("ProductDetailsLabel", rtl ? "مشاهده محصول" : "View product")} <span>↗</span></a>
                <div className="catalog-cart-actions" aria-label="Product order quantity">{(orderCart[product.id] || 0) > 0 ? <>
                  <button type="button" aria-label="Decrease quantity" onClick={() => updateOrderCart(product.id, (orderCart[product.id] || 0) - 1)}>−</button><output aria-live="polite">{orderCart[product.id]}</output>
                  <button type="button" aria-label="Increase quantity" onClick={() => updateOrderCart(product.id, (orderCart[product.id] || 0) + 1)}>+</button>
                  <button type="button" className="cart-remove" aria-label="Remove from cart" onClick={() => updateOrderCart(product.id, 0)}>×</button>
                </> : <button type="button" className="cart-add" onClick={() => updateOrderCart(product.id, 1)}>{read("catalogOrderButton", "افزودن به سفارش")}</button>}</div>
              </div>
            </div>
            <div className="product-cinema-index"><b>{String(index + 1).padStart(2, "0")}</b><span>/ {String(count).padStart(2, "0")}</span></div>
          </article>;
        })}</div> : <p className="empty-state">{read("ProductsEmpty")}</p>}
        {count > 1 && <nav className="products-cinema-nav" aria-label={rtl ? "ناوبری عمودی محصولات" : "Vertical product gauge"}>
          <svg className="products-cinema-gauge-svg" viewBox="0 0 150 320" aria-hidden="true">
            <path className="products-gauge-track" d="M 112 18 C 24 74 24 246 112 302" pathLength="100"/>
            <path className="products-gauge-progress" d="M 112 18 C 24 74 24 246 112 302" pathLength="100" style={{ strokeDashoffset: 100 - (productActiveIndex / (count - 1)) * 100 }}/>
          </svg>
          <div className="products-cinema-nav-label"><small>{rtl ? "گروه کالا" : "COLLECTION"}</small><strong>{activeGroup}</strong><span>{String(productActiveIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span></div>
          <div className="products-cinema-nav-stops">{items.map((product, index) => <button type="button" key={product.id} style={{ top: ((index / (count - 1)) * 100) + "%", left: (75 - 59 * (1 - Math.cos(2 * Math.PI * index / (count - 1))) / 2) + "%" }} className={index === productActiveIndex ? "active" : ""} onClick={() => jumpToSequence("products", index)} aria-label={(rtl ? "رفتن به محصول " : "Go to product ") + (index + 1)} aria-current={index === productActiveIndex ? "step" : undefined}><span>{String(index + 1).padStart(2, "0")}</span></button>)}</div>
        </nav>}
      </div>
    </section>
  );
}
