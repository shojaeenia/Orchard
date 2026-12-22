import * as LucideIcons from "lucide-react";
import type { CmsItem } from "../../lib/homepage-types";
import { field, media } from "../../lib/homepage-content";

type Props = { section: CmsItem; items: CmsItem[]; read: (name: string, fallback?: string) => string };

export default function HomepageAboutSection({ section, items, read }: Props) {
  const fields = section.fields || {};
  const summaryHtml = field(fields.SummaryHtml) || field(fields.Body);
  const dynamicFeatures = items.flatMap(block => block.items || []);
  const image = media(fields.Image);
  return (
    <section id="about" className="section about-section" key={section.id}>
      <div className="container about-grid">
        <div className="about-visual">
          <div className="about-photo" style={image ? { backgroundImage: 'url("' + image + '")' } : undefined}/>
          <div className="experience-card"><strong data-counter={field(fields.ExperienceYears)}>{Number(field(fields.ExperienceYears)) ? "0" : field(fields.ExperienceYears)}</strong><span>{field(fields.ExperienceLabel)}</span></div>
          <div className="visual-outline"/>
        </div>
        <div className="about-copy">
          <span className="eyebrow">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><div className="accent-line"/>
          <div className="rich-copy" dangerouslySetInnerHTML={{ __html: summaryHtml }}/>
          {dynamicFeatures.length > 0 && <div className="feature-list">{dynamicFeatures.map(feature => {
            const values = feature.fields || {};
            const raw = field(values.Icon).trim();
            const iconName = raw.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join("");
            const Icon = (LucideIcons as unknown as Record<string, any>)[iconName] || LucideIcons.Sparkles;
            return <div className="about-feature-card" key={feature.id}><span className="about-feature-icon"><Icon size={20}/></span><b>{field(values.Title) || feature.displayText}</b><small>{field(values.Description)}</small>{field(values.Value) && <strong>{field(values.Value)} {field(values.Unit)}</strong>}</div>;
          })}</div>}
          <a className="text-link" href="/about/">{read("More")} <span>←</span></a>
        </div>
      </div>
    </section>
  );
}
