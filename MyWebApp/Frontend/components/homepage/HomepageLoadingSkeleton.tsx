export default function HomepageLoadingSkeleton() {
  return (
    <div className="home-skeleton-content" aria-label="Loading homepage content">
      <section className="home-skeleton-hero"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title"/><span className="skeleton skeleton-title skeleton-medium"/><span className="skeleton skeleton-line skeleton-medium"/><span className="skeleton skeleton-line skeleton-short"/><div className="home-skeleton-actions"><span className="skeleton"/><span className="skeleton"/></div></div></section>
      <section className="section"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title home-skeleton-heading"/><div className="services-grid">{Array.from({length:3},(_,i)=><article className="service-card" key={i}><span className="skeleton skeleton-media"/><span className="skeleton skeleton-line skeleton-medium"/><span className="skeleton skeleton-line"/></article>)}</div></div></section>
      <section className="section"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title home-skeleton-heading"/><div className="product-grid">{Array.from({length:3},(_,i)=><article className="product-card skeleton-card" key={i}><span className="skeleton skeleton-media"/><span className="skeleton skeleton-line skeleton-title"/><span className="skeleton skeleton-line"/></article>)}</div></div></section>
    </div>
  );
}
