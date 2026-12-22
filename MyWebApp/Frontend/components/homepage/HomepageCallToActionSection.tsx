import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

export default function HomepageCallToActionSection({ section }: { section: CmsItem }) {
  const fields = section.fields || {};
  return (
    <section className="cta-band" id="call-to-action" key={section.id}>
      <div className="container cta-inner">
        <div><span className="eyebrow light">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Body)}</p></div>
        <a className="btn btn-white" href={field(fields.ButtonUrl) || "/orders/"}>{field(fields.ButtonLabel)} <span>←</span></a>
      </div>
    </section>
  );
}
