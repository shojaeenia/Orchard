import type { CSSProperties, Dispatch, SetStateAction } from "react";
import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

type Props = {
  section: CmsItem;
  images: string[];
  direction: string;
  rtl: boolean;
  galleryActiveIndex: number;
  prefersReducedMotion: boolean;
  setLightboxIndex: Dispatch<SetStateAction<number | null>>;
  selectGalleryImage: (index: number) => void;
  read: (name: string, fallback?: string) => string;
};

export default function HomepageGallerySection({
  section, images, direction, rtl, galleryActiveIndex, prefersReducedMotion,
  setLightboxIndex, selectGalleryImage, read
}: Props) {
  const fields = section.fields || {};
  const count = images.length;
  return (
    <section id="gallery" className="section gallery-cinema-section" key={section.id} data-gsap-sequence="gallery" data-sequence-count={Math.max(1, count)} style={{ "--sequence-count": Math.max(1, count) } as CSSProperties}>
      <div className="gallery-cinema-stage" dir={direction}>
        <div className="gallery-cinema-heading"><span className="eyebrow light">{read("Gallery")}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p></div>
        {count > 0 && <div className="gallery-cinema-scenes">{images.map((src, index) => {
          const inactive = !prefersReducedMotion && index !== galleryActiveIndex;
          return <article className={"gallery-cinema-scene " + (index === galleryActiveIndex ? "is-current" : "")} key={src + index} data-scene-index={index} aria-hidden={inactive} inert={inactive}>
            <button type="button" className="gallery-cinema-open" onClick={() => setLightboxIndex(index)} aria-label={rtl ? "نمایش تصویر تمام‌صفحه" : "Open fullscreen image"}>
              <img className="gallery-cinema-image" src={src} alt={field(fields.Title) + " " + (index + 1)} loading={index < 2 ? "eager" : "lazy"} decoding="async"
                onLoad={event => event.currentTarget.parentElement?.removeAttribute("data-image-error")}
                onError={event => { event.currentTarget.parentElement?.setAttribute("data-image-error", "true"); console.warn("Gallery media failed to load:", src); }}/>
            </button>
            <div className="gallery-cinema-vignette"/>
          </article>;
        })}</div>}
        {count === 0 && <p className="gallery-cinema-empty">{read("GalleryEmpty", "تصویری برای نمایش در گالری ثبت نشده است.")}</p>}
        {count > 0 && <div className="gallery-cinema-counter" aria-live="polite"><b>{String(galleryActiveIndex + 1).padStart(2, "0")}</b><span>/ {String(count).padStart(2, "0")}</span></div>}
        {count > 1 && <nav className="gallery-cinema-rail" aria-label={rtl ? "ناوبری گالری" : "Gallery navigation"}>
          <button type="button" className="gallery-cinema-arrow" onClick={() => selectGalleryImage(Math.max(0, galleryActiveIndex - 1))} aria-label={rtl ? "تصویر قبلی" : "Previous image"}>↑</button>
          <div className="gallery-cinema-thumbnails">{images.map((src, index) => <button type="button" key={src + index} className={index === galleryActiveIndex ? "active" : ""} onClick={() => selectGalleryImage(index)} aria-pressed={index === galleryActiveIndex} aria-label={(rtl ? "انتخاب تصویر " : "Select image ") + (index + 1)}><img src={src} alt="" loading="lazy"/><span>{String(index + 1).padStart(2, "0")}</span></button>)}</div>
          <button type="button" className="gallery-cinema-arrow" onClick={() => selectGalleryImage(Math.min(count - 1, galleryActiveIndex + 1))} aria-label={rtl ? "تصویر بعدی" : "Next image"}>↓</button>
        </nav>}
      </div>
    </section>
  );
}
