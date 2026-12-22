import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

type Props = {
  section: CmsItem;
  items: CmsItem[];
};

export default function HomepageFaqSection({ section, items }: Props) {
  const fields = section.fields || {};
  return (
    <section id="faq" className="section faq-section" key={section.id}>
      <div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p></div></div>
        <div className="faq-list">
          {items.map(item => <details className="faq-item" key={item.id}>
            <summary>{field(item.fields?.Question) || item.displayText}</summary>
            <div className="rich-copy" dangerouslySetInnerHTML={{ __html: field(item.fields?.Answer) }}/>
          </details>)}
        </div>
      </div>
    </section>
  );
}
