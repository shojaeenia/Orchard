import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

type Props = { section: CmsItem; items: CmsItem[]; rtl: boolean };

export default function HomepageBranchesSection({ section, items, rtl }: Props) {
  const fields = section.fields || {};
  return (
    <section id="branches" className="section branches-section" key={section.id}>
      <div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p></div></div>
        <div className="branches-grid">{items.map(item => {
          const branch = item.fields || {};
          const legal = field(branch.EntityType).toLowerCase() === "legal";
          const name = legal ? (field(branch.OrganizationName) || item.displayText) : [field(branch.FirstName), field(branch.LastName)].filter(Boolean).join(" ");
          return <article className="branch-card" key={item.id}>
            <span className="branch-kind">{legal ? (rtl ? "حقوقی" : "Organization") : (rtl ? "حقیقی" : "Individual")}</span>
            <h3>{name}</h3>
            <div className="branch-contact">{field(branch.Landline) && <a href={"tel:" + field(branch.Landline)}>☎ {field(branch.Landline)}</a>}{field(branch.Mobile) && <a href={"tel:" + field(branch.Mobile)}>◉ {field(branch.Mobile)}</a>}</div>
            {field(branch.Address) && <p className="branch-address">⌖ {field(branch.Address)}</p>}
          </article>;
        })}</div>
      </div>
    </section>
  );
}
