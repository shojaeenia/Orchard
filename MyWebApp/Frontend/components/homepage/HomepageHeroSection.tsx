import type { CSSProperties } from "react";
import type { CmsItem } from "../../lib/homepage-types";
import { field, media } from "../../lib/homepage-content";

type Props = {
  section: CmsItem;
  items: CmsItem[];
  activeSlide: number;
  heroTextureVariant: number;
  heroEntryDirections: string[];
  jumpToHeroSlide: (index: number) => void;
  go: (id: string) => void;
  read: (name: string, fallback?: string) => string;
};

export default function HomepageHeroSection({ section, items, activeSlide, heroTextureVariant, heroEntryDirections, jumpToHeroSlide, go, read }: Props) {
  const slide = items[activeSlide] || items[0];
  const fields = slide?.fields || {};
  return (
    <section id="home" className="hero" data-gsap-hero="" key={section.id}>
      {items.map((item, index) => {
        const values = item.fields || {};
        const image = media(values.Media);
        const mediaType = field(values.MediaType).trim().toLowerCase();
        const isVideo = mediaType === "video" || /\.(mp4|webm|ogg|mov|m4v)(?:[?#]|$)/i.test(image);
        const slideStyle = { ...(!isVideo && image ? { backgroundImage: 'url("' + image + '")' } : {}) } as CSSProperties;
        return <div key={item.id} className={"hero-slide" + (index === activeSlide ? " visible" : "")} style={slideStyle}>
          {isVideo && image && <video className="hero-video" autoPlay muted loop playsInline preload="metadata" poster={media(values.Poster)} aria-hidden="true" tabIndex={-1}><source src={image}/></video>}
        </div>;
      })}
      <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      {slide && <div className={"hero-content pos-" + (field(fields.TextPosition) || "right") + " texture-variant-" + heroTextureVariant} key={slide.id}>
        <span className={"eyebrow light hero-enter " + heroEntryDirections[0]}>{field(fields.Eyebrow)}</span>
        <h1 className={"hero-enter " + heroEntryDirections[1]}>{field(fields.Title)}<br/><span className={"hero-enter " + heroEntryDirections[2]}>{field(fields.Subtitle)}</span></h1>
        <p className={"hero-enter " + heroEntryDirections[3]}>{field(fields.Description)}</p>
        <div className="hero-buttons">
          <a className={"btn btn-primary hero-enter " + heroEntryDirections[4]} href={field(fields.PrimaryButtonUrl) || "/products/"}>{field(fields.PrimaryButtonLabel) || read("HeroCta")} <span>←</span></a>
          {field(fields.SecondaryButtonLabel) ? <a className={"play-link hero-enter " + heroEntryDirections[5]} href={field(fields.SecondaryButtonUrl) || "#about"}><span className="play-icon">▶</span>{field(fields.SecondaryButtonLabel)}</a> : <button className={"play-link hero-enter " + heroEntryDirections[5]} onClick={() => go("about")}><span className="play-icon">▶</span>{read("More")}</button>}
        </div>
      </div>}
      <div className="hero-bottom"><div className="slide-count"><b>0{activeSlide + 1}</b><span/>0{items.length}</div>
        <div className="slide-dots">{items.map((item, index) => <button type="button" key={item.id} aria-label={"slide " + (index + 1)} className={index === activeSlide ? "selected" : ""} onClick={() => jumpToHeroSlide(index)}/>)}</div>
      </div>
    </section>
  );
}
