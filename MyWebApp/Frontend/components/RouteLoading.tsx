export default function RouteLoading() {
  return (
    <main className="route-loading" aria-label="Loading page" aria-busy="true">
      <div className="top-strip"><div className="container strip-inner"><span className="skeleton skeleton-line skeleton-short" /></div></div>
      <header className="main-header"><div className="container nav-inner"><span className="skeleton skeleton-title" /><span className="skeleton skeleton-line skeleton-medium" /></div></header>
      <section className="section"><div className="container">
        <span className="skeleton skeleton-line skeleton-short" />
        <span className="skeleton skeleton-title route-loading-title" />
        <span className="skeleton skeleton-line route-loading-description" />
        <div className="product-grid skeleton-grid">{Array.from({ length: 6 }, (_, index) => <article className="product-card skeleton-card" key={index}><span className="skeleton skeleton-media" /><span className="skeleton skeleton-line skeleton-short" /><span className="skeleton skeleton-line skeleton-title" /><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line skeleton-medium" /></article>)}</div>
      </div></section>
      <footer className="footer route-loading-footer"><div className="container footer-main">{Array.from({ length: 4 }, (_, index) => <div key={index}><span className="skeleton skeleton-line skeleton-medium" /><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line skeleton-short" /></div>)}</div></footer>
    </main>
  );
}
