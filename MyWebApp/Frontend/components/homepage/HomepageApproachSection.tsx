import type { CSSProperties } from "react";
import type { CmsItem } from "../../lib/homepage-types";
import { field, media, sectionBackgroundStyle } from "../../lib/homepage-content";

export default function HomepageApproachSection({ section }: { section: CmsItem }) {
  const fields = section.fields || {};
  const background = media(fields.BackgroundImage);
  const sectionBackground = sectionBackgroundStyle(fields);
  const parallaxStyle = sectionBackground.backgroundImage
    ? sectionBackground
    : background ? { backgroundImage: 'url("' + background + '")' } : undefined;
  return (
    <section id="approach" className="parallax-band" key={section.id}>
      <div className="parallax-bg" style={parallaxStyle as CSSProperties}/>
      <div className="container parallax-content"><span className="eyebrow light">{field(fields.Eyebrow)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Body)}</p></div>
    </section>
  );
}
