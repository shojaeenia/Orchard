"use client";

import { useEffect, useState } from "react";
import SiteChrome from "../../components/SiteChrome";
import { loadSiteContent, type SiteContent } from "../../lib/site-content";

const field = (value: any): string => typeof value === "string" ? value : typeof value?.Html === "string" ? value.Html : typeof value?.Text === "string" ? value.Text : typeof value?.text === "string" ? value.text : "";
const media = (value: any): string => { const path = value?.Paths?.[0] || ""; return path ? (String(path).startsWith("/") ? path : "/media/" + path) : ""; };

export default function AboutPage() {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [about, setAbout] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cms, response] = await Promise.all([
          loadSiteContent(), fetch("/api/site/home", { credentials: "same-origin", cache: "no-store" })
        ]);
        if (!response.ok) throw new Error("دریافت محتوای درباره ما ناموفق بود.");
        const home = await response.json();
        const section = (home.sections || []).find((x: any) => x.contentType === "AboutSection");
        if (active) { setContent(cms); setAbout(section || null); }
      } catch (error) { console.error(error); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  const f = about?.fields || {};
  return <SiteChrome content={content}>
    <main className="about-page" dir={content?.direction}>
      {loading ? <div className="container editorial-detail-loading"><span className="skeleton skeleton-title"/><span className="skeleton skeleton-media"/></div>
      : !about ? <div className="container"><p className="empty-state">محتوای درباره ما منتشر نشده است.</p></div>
      : <>
        <section className="about-page-intro"><div className="container about-page-intro-grid">
          <div><span className="eyebrow">{field(f.Eyebrow)}</span><h1>{field(f.Title) || about.displayText}</h1>
            <div className="rich-copy" dangerouslySetInnerHTML={{__html:field(f.SummaryHtml) || field(f.Body)}}/>
          </div>
          {media(f.Image) && <img src={media(f.Image)} alt={field(f.Title) || about.displayText}/>}
        </div></section>
        <section className="about-blocks-section"><div className="container">
          {(about.items || []).map((block: any, index: number) => {
            const bf = block.fields || {};
            const source = media(bf.Media);
            const video = field(bf.MediaType).toLowerCase() === "video" || /\.(mp4|webm|ogg|mov|m4v)(?:[?#]|$)/i.test(source);
            return <article className={"about-content-block " + (index % 2 ? "reverse" : "")} key={block.id}>
              <div className="about-content-copy"><span className="eyebrow">0{index + 1}</span><h2>{field(bf.Title) || block.displayText}</h2>
                <div className="rich-copy" dangerouslySetInnerHTML={{__html:field(bf.Body)}}/>
                {(block.items || []).length > 0 && <div className="about-dynamic-features">{block.items.map((feature: any)=><div className="about-dynamic-feature" key={feature.id}>
                  <span>{field(feature.fields?.Icon) || "✓"}</span><div><b>{field(feature.fields?.Title) || feature.displayText}</b><p>{field(feature.fields?.Description)}</p></div>
                </div>)}</div>}
              </div>
              {source && <div className="about-content-media">{video ? <video controls playsInline preload="metadata" src={source}/> : <img src={source} alt={field(bf.Title)}/>}</div>}
            </article>;
          })}
        </div></section>
      </>}
    </main>
  </SiteChrome>;
}
