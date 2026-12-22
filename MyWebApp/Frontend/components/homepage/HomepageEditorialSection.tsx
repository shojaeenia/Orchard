import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";
import { formatPersianDate } from "../../lib/date-format";

type Props = {
  section: CmsItem;
  items: CmsItem[];
  read: (name: string, fallback?: string) => string;
};

export default function HomepageEditorialSection({ section, items, read }: Props) {
  const fields = section.fields || {};
  const isNews = section.contentType === "NewsSection";
  const href = isNews ? "/news/detail/?slug=" : "/events/detail/?slug=";
  return (
    <section id={isNews ? "news" : "events"} className={"section editorial-section " + (isNews ? "news-section" : "events-section")} key={section.id}>
      <div className="container">
        <div className="section-heading">
          <div><span className="eyebrow">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p></div>
          <a className="text-link" href={isNews ? "/news/" : "/events/"}>{read("More")} <span>←</span></a>
        </div>
        <div className="editorial-grid">
          {items.slice(0, Math.max(1, Number(field(fields.DisplayCount)) || 3)).map(item => (
            <article className="editorial-card" key={item.id}>
              {item.featuredImageUrl && <img src={item.featuredImageUrl} alt={item.title || item.displayText || ""} loading="lazy"/>}
              <div className="editorial-card-body">
                {(item.publishDate || item.startDateTime) && <time dateTime={item.publishDate || item.startDateTime}>{formatPersianDate(item.publishDate || item.startDateTime)}</time>}
                <h3>{item.title || item.displayText}</h3><p>{item.summary || ""}</p>
                <a className="text-link" href={href + encodeURIComponent(item.slug || item.id)}>{read("More")} <span>←</span></a>
              </div>
            </article>
          ))}
        </div>
        {items.length === 0 && <p className="empty-state">{read("EditorialEmpty", "موردی برای نمایش وجود ندارد.")}</p>}
      </div>
    </section>
  );
}
