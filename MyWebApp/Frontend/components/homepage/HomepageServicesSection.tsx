import * as LucideIcons from "lucide-react";
import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

export default function HomepageServicesSection({ section, items }: { section: CmsItem; items: CmsItem[] }) {
  const fields = section.fields || {};
  return (
    <section id="services" className="section services-section" key={section.id}>
      <div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2></div></div>
        <div className="services-grid">{items.map(item => {
          const raw = field(item.fields?.Icon).trim();
          const iconName = raw.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join("");
          const Icon = (LucideIcons as unknown as Record<string, any>)[iconName] || LucideIcons.Sparkles;
          return <article className="service-card" key={item.id}>
            <div className="service-icon"><Icon size={26} strokeWidth={1.8} aria-hidden="true"/></div>
            <h3>{field(item.fields?.Title)}</h3><p>{field(item.fields?.Description)}</p>
          </article>;
        })}</div>
      </div>
    </section>
  );
}
