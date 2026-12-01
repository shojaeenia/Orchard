"use client";

import { useEffect, useMemo, useState } from "react";
import { loadSiteContent, type SiteContent } from "../lib/site-content";
import { formatPersianDate } from "../lib/date-format";
import SiteChrome from "./SiteChrome";

type Editorial = {
  id: string; title: string; slug: string; summary: string; publishDate?: string;
  startDateTime?: string; endDateTime?: string; location?: string; eventMode?: string; featuredImageUrl?: string;
};
const PAGE_SIZE = 6;

export default function EditorialListing({ kind }: { kind: "news" | "events" }) {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [items, setItems] = useState<Editorial[]>([]);
  const [page, setPage] = useState(1);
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
        // Keep the exact server order; the visible ordinal is derived from the array index only.
        setItems(Array.isArray(payload?.[kind]) ? payload[kind] : []);
        setPage(1);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "خطا در دریافت اطلاعات");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [kind]);

  const locale = content?.cultureTag || "fa-IR";
  const isFa = locale.toLowerCase().startsWith("fa");
  const isAr = locale.toLowerCase().startsWith("ar");
  const labels = kind === "news"
    ? { title: isFa ? "اخبار" : isAr ? "الأخبار" : "News", eyebrow: isFa ? "تازه‌های مجموعه" : isAr ? "آخر الأخبار" : "Latest updates", description: isFa ? "آخرین خبرها و اطلاعیه‌های مجموعه را دنبال کنید." : isAr ? "تابع أحدث الأخبار والإعلانات." : "Follow the latest news and announcements.", read: isFa ? "مشاهده جزئیات" : isAr ? "عرض التفاصيل" : "Read details", empty: isFa ? "در حال حاضر خبری برای نمایش وجود ندارد." : isAr ? "لا توجد أخبار متاحة حاليًا." : "There is no news to display yet." }
    : { title: isFa ? "رویدادها" : isAr ? "الفعاليات" : "Events", eyebrow: isFa ? "برنامه‌های پیش‌رو" : isAr ? "الفعاليات القادمة" : "Upcoming events", description: isFa ? "در رویدادها و برنامه‌های تخصصی ما همراه باشید." : isAr ? "شاركنا الفعاليات والبرامج المتخصصة." : "Join our events and specialist programs.", read: isFa ? "مشاهده جزئیات" : isAr ? "عرض التفاصيل" : "Read details", empty: isFa ? "در حال حاضر رویدادی برای نمایش وجود ندارد." : isAr ? "لا توجد فعاليات متاحة حاليًا." : "There are no events to display yet." };
  const pageCount = Math.ceil(items.length / PAGE_SIZE);
  const visibleItems = useMemo(() => items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [items, page]);
  const detailPath = kind === "news" ? "/news/detail/?slug=" : "/events/detail/?slug=";
  const previousLabel = isFa ? "قبلی" : isAr ? "السابق" : "Previous";
  const nextLabel = isFa ? "بعدی" : isAr ? "التالي" : "Next";

  return <SiteChrome content={content}>
    <main className="editorial-page" dir={content?.direction}>
      <section className="editorial-page-hero"><div className="container">
        <span className="eyebrow">{labels.eyebrow}</span><h1>{labels.title}</h1><p>{labels.description}</p>
      </div></section>
      <section className="section editorial-list-section"><div className="container">
        {loading ? <div className="editorial-grid">{Array.from({length:3},(_,i)=><div className="editorial-card skeleton-card" key={i}><span className="skeleton skeleton-media"/><div className="editorial-card-body"><span className="skeleton skeleton-line"/><span className="skeleton skeleton-title"/></div></div>)}</div>
        : error ? <p className="admin-alert error">{error}</p>
        : items.length ? <>
          <div className="editorial-grid">{visibleItems.map((item,index)=><article className="editorial-card editorial-numbered-card" key={item.id}>
            <span className="editorial-record-number" aria-label={String((page-1)*PAGE_SIZE+index+1)}>{String((page-1)*PAGE_SIZE+index+1).padStart(2,"0")}</span>
            {item.featuredImageUrl && <img src={item.featuredImageUrl} alt={item.title} loading="lazy"/>}
            <div className="editorial-card-body">
              {(item.publishDate || item.startDateTime) && <time dateTime={item.publishDate || item.startDateTime}>{formatPersianDate(item.publishDate || item.startDateTime)}</time>}
              <h2>{item.title}</h2><p>{item.summary}</p>
              {kind === "events" && <div className="editorial-meta">{item.eventMode} {item.location ? " · " + item.location : ""}</div>}
              <a className="text-link" href={detailPath+encodeURIComponent(item.slug || item.id)}>{labels.read} <span>←</span></a>
            </div>
          </article>)}</div>
          {pageCount > 1 && <nav className="editorial-pagination" aria-label={isFa ? "صفحه‌بندی" : "Pagination"}>
            <button type="button" disabled={page===1} onClick={()=>{setPage(p=>p-1);window.scrollTo({top:0,behavior:"smooth"});}}>{previousLabel}</button>
            <div>{Array.from({length:pageCount},(_,i)=><button type="button" key={i+1} className={page===i+1?"active":""} aria-current={page===i+1?"page":undefined} onClick={()=>{setPage(i+1);window.scrollTo({top:0,behavior:"smooth"});}}>{i+1}</button>)}</div>
            <span>{isFa?"صفحه":isAr?"صفحة":"Page"} {page} / {pageCount}</span>
            <button type="button" disabled={page===pageCount} onClick={()=>{setPage(p=>p+1);window.scrollTo({top:0,behavior:"smooth"});}}>{nextLabel}</button>
          </nav>}
        </> : <p className="empty-state">{labels.empty}</p>}
      </div></section>
    </main>
  </SiteChrome>;
}
