import * as LucideIcons from "lucide-react";
import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

type Props = { section: CmsItem; items: CmsItem[] };

export default function HomepageStatisticsSection({ section, items }: Props) {
  const fields = section.fields || {};
  return (
    <section id="statistics" className="section statistics-section" key={section.id}>
      <div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p></div></div>
        <div className="kpi-grid">{items.map(item => {
          const values = item.fields || {};
          const rawIcon = field(values.Icon).trim();
          const rawValue = field(values.Value).trim();
          const iconName = rawIcon.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join("");
          const Icon = (LucideIcons as unknown as Record<string, any>)[iconName] || LucideIcons.BarChart3;
          const normalized = rawValue.replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
          const match = normalized.match(/[-+]?\d[\d,]*(?:\.\d+)?/);
          const numeric = match ? Number(match[0].replace(/,/g, "")) : Number.NaN;
          const hasNumeric = rawValue.length > 0 && Number.isFinite(numeric);
          const suffix = hasNumeric && match ? normalized.replace(match[0], "").trim() : "";
          return <article className="kpi-card" key={item.id}><span className="kpi-icon"><Icon size={25}/></span><strong><span className="kpi-number" data-counter={hasNumeric ? numeric : undefined} data-counter-suffix={suffix}>{hasNumeric ? "0" : rawValue}</span><small>{field(values.Unit)}</small></strong><h3>{item.displayText}</h3><p>{field(values.Description)}</p></article>;
        })}</div>
      </div>
    </section>
  );
}
