"use client";

import { useEffect, useState } from "react";
import * as LucideIcons from "lucide-react";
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
        {(about.features || []).length > 0 && <section className="about-page-features"><div className="container"><div className="feature-value-grid">
          {(about.features || []).map((feature: any) => { const ff=feature.fields||{},raw=field(ff.Icon).trim(),key=raw.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase().split("-").map((x:string)=>x.charAt(0).toUpperCase()+x.slice(1)).join(""),Icon=(LucideIcons as unknown as Record<string,any>)[key]||LucideIcons.Sparkles,value=field(ff.Value),display=field(ff.DisplayType).toLowerCase(),type=field(ff.ValueType).toLowerCase();return <article className="feature-value-card" key={feature.id}><span className="feature-value-icon"><Icon size={22}/></span><div className="feature-value-copy"><b>{field(ff.Title)||feature.displayText}</b><small>{field(ff.Description)}</small>{value&&<div className="feature-value-display">{type==="boolean"?(value==="true"?"✓":"×"):display==="stars"?"★".repeat(Math.max(0,Math.min(5,Number(value)||0))):<><strong>{value}</strong>{field(ff.Unit)&&<small>{field(ff.Unit)}</small>}</>}</div>}{(display==="progress"||display==="percentage")&&<div className="feature-progress"><span style={{width:Math.max(0,Math.min(100,Number(value)||0))+"%"}}/></div>}</div></article>;})}
        </div></div></section>}
        <section className="about-blocks-section"><div className="container">
          {(about.items || []).map((block: any, index: number) => {
            const bf = block.fields || {};
            const source = media(bf.Media);
            const video = field(bf.MediaType).toLowerCase() === "video" || /\.(mp4|webm|ogg|mov|m4v)(?:[?#]|$)/i.test(source);
            return <article className={"about-content-block " + (index % 2 ? "reverse" : "")} key={block.id}>
              <div className="about-content-copy"><span className="eyebrow">0{index + 1}</span><h2>{field(bf.Title) || block.displayText}</h2>
                <div className="rich-copy" dangerouslySetInnerHTML={{__html:field(bf.Body)}}/>
                {(block.items || []).length > 0 && <div className="feature-value-grid">{block.items.map((feature: any)=>{const ff=feature.fields||{},raw=field(ff.Icon).trim(),key=raw.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase().split("-").map((x:string)=>x.charAt(0).toUpperCase()+x.slice(1)).join(""),Icon=(LucideIcons as unknown as Record<string,any>)[key]||LucideIcons.Sparkles;return <article className="feature-value-card" key={feature.id}><span className="feature-value-icon"><Icon size={20}/></span><div className="feature-value-copy"><b>{field(ff.Title)||feature.displayText}</b><small>{field(ff.Description)}</small>{field(ff.Value)&&<strong>{field(ff.Value)} {field(ff.Unit)}</strong>}</div></article>;})}</div>}
              </div>
              {source && <div className="about-content-media">{video ? <video controls playsInline preload="metadata" src={source}/> : <img src={source} alt={field(bf.Title)}/>}</div>}
            </article>;
          })}
        </div></section>
      </>}
    </main>
  </SiteChrome>;
}
