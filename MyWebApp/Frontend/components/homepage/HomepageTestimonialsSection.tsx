import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

type Props = {
  section: CmsItem;
  items: CmsItem[];
  read: (name: string, fallback?: string) => string;
};

export default function HomepageTestimonialsSection({ section, items, read }: Props) {
  const fields = section.fields || {};
  return (
    <section id="testimonials" className="section testimonials-section" key={section.id}>
      <div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(fields.Eyebrow) || field(fields.Title)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p></div></div>
        {items.length ? <div className="testimonial-grid">{items.map(item => (
          <article className="testimonial-card" key={item.id}>
            <div className="testimonial-stars">{"★".repeat(Math.max(0, Math.min(5, Number(field(item.fields?.Rating)) || 0)))}</div>
            <blockquote>{field(item.fields?.Quote)}</blockquote><b>{field(item.fields?.CustomerName) || item.displayText}</b><small>{field(item.fields?.Role)}</small>
          </article>
        ))}</div> : <p className="empty-state">{read("TestimonialsEmpty")}</p>}
      </div>
    </section>
  );
}
