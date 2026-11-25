"use client";

import { useEffect, useState } from "react";
import { loadSiteContent, type SiteContent } from "../lib/site-content";
import SiteChrome from "./SiteChrome";

type Editorial = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  publishDate?: string;
  startDateTime?: string;
  endDateTime?: string;
  location?: string;
  eventMode?: string;
  featuredImageUrl?: string;
};

export default function EditorialListing({ kind }: { kind: "news" | "events" }) {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [items, setItems] = useState<Editorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cms, response] = await Promise.all([
          loadSiteContent(),
          fetch("/api/site/news-events", { credentials: "same-origin", cache: "no-store" })
        ]);
        if (!response.ok) throw new Error("دریافت اطلاعات با خطا روبه‌رو شد.");
        const payload = await response.json();
        if (!active) return;
        setContent(cms);
        setItems(Array.isArray(payload?.[kind]) ? payload[kind] : []);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "خطا در دریافت اطلاعات");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [kind]);

  const title = kind === "news" ? "اخبار" : "رویدادها";
  const detailPath = kind === "news" ? "/news/detail/?slug=" : "/events/detail/?slug=";

  return <SiteChrome content={content}>
    <main className="editorial-page" dir={content?.direction}>
      <section className="editorial-page-hero"><div className="container">
        <span className="eyebrow">{kind === "news" ? "تازه‌های مجموعه" : "برنامه‌های پیش‌رو"}</span>
        <h1>{title}</h1>
        <p>{kind === "news" ? "آخرین خبرها و اطلاعیه‌های مجموعه را دنبال کنید." : "در رویدادها و برنامه‌های تخصصی ما همراه باشید."}</p>
      </div></section>
      <section className="section editorial-list-section"><div className="container">
        {loading ? <div className="editorial-grid">{Array.from({length:3},(_,i)=><div className="editorial-card skeleton-card" key={i}><span className="skeleton skeleton-media"/><div className="editorial-card-body"><span className="skeleton skeleton-line"/><span className="skeleton skeleton-title"/></div></div>)}</div>
        : error ? <p className="admin-alert error">{error}</p>
        : items.length ? <div className="editorial-grid">{items.map(item=><article className="editorial-card" key={item.id}>
          {item.featuredImageUrl && <img src={item.featuredImageUrl} alt={item.title} loading="lazy"/>}
          <div className="editorial-card-body">
            <small>{item.publishDate || item.startDateTime || ""}</small>
            <h2>{item.title}</h2><p>{item.summary}</p>
            {kind === "events" && <div className="editorial-meta">{item.eventMode} {item.location ? " · " + item.location : ""}</div>}
            <a className="text-link" href={detailPath + encodeURIComponent(item.slug || item.id)}>مشاهده جزئیات <span>←</span></a>
          </div>
        </article>)}</div> : <p className="empty-state">در حال حاضر موردی برای نمایش وجود ندارد.</p>}
      </div></section>
    </main>
  </SiteChrome>;
}
