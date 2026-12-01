"use client";

import { useEffect, useState } from "react";
import { loadSiteContent, type SiteContent } from "../lib/site-content";
import SiteChrome from "./SiteChrome";
import { formatPersianDate } from "../lib/date-format";

type Detail = {
  id: string; title: string; summary: string; body: string; slug: string;
  author?: string; publishDate?: string; startDateTime?: string; endDateTime?: string; location?: string;
  registrationUrl?: string; eventMode?: string; organizer?: string; tags?: string;
  featuredImageUrl?: string;
};

export default function EditorialDetail({ kind }: { kind: "news" | "event" }) {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [item, setItem] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cms = await loadSiteContent();
        const slug = new URLSearchParams(window.location.search).get("slug") || "";
        if (!slug) throw new Error("نشانی این محتوا معتبر نیست.");
        const response = await fetch("/api/site/news-events/detail?type=" + kind + "&slug=" + encodeURIComponent(slug), {
          credentials: "same-origin", cache: "no-store"
        });
        if (!response.ok) throw new Error(response.status === 404 ? "محتوای موردنظر پیدا نشد." : "دریافت محتوا با خطا روبه‌رو شد.");
        const data = await response.json();
        if (!active) return;
        setContent(cms);
        setItem(data);
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "خطا در دریافت محتوا");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [kind]);

  const locale = content?.cultureTag || "fa-IR";
  const isFa = locale.toLowerCase().startsWith("fa");
  const isAr = locale.toLowerCase().startsWith("ar");
  const labels = { news: isFa ? "اخبار" : isAr ? "الأخبار" : "News", event: isFa ? "رویدادها" : isAr ? "الفعاليات" : "Events", detailNews: isFa ? "خبر" : isAr ? "خبر" : "News article", detailEvent: isFa ? "رویداد" : isAr ? "فعالية" : "Event", back: isFa ? "بازگشت به فهرست" : isAr ? "العودة إلى القائمة" : "Back to list", register: isFa ? "ثبت‌نام در رویداد" : isAr ? "التسجيل في الفعالية" : "Register for event", author: isFa ? "نویسنده" : isAr ? "الكاتب" : "Author", tags: isFa ? "برچسب‌ها" : isAr ? "الوسوم" : "Tags", end: isFa ? "پایان" : isAr ? "النهاية" : "Ends", location: isFa ? "محل برگزاری" : isAr ? "الموقع" : "Location", mode: isFa ? "شیوه برگزاری" : isAr ? "طريقة الانعقاد" : "Format", organizer: isFa ? "برگزارکننده" : isAr ? "المنظم" : "Organizer", missing: isFa ? "محتوای موردنظر پیدا نشد." : isAr ? "لم يتم العثور على المحتوى المطلوب." : "The requested content was not found.", invalid: isFa ? "نشانی این محتوا معتبر نیست." : isAr ? "رابط المحتوى غير صالح." : "This content URL is invalid." };
  const date = item?.publishDate || item?.startDateTime || "";
  return <SiteChrome content={content}>
    <main className="editorial-detail-page" dir={content?.direction}>
      {loading ? <div className="container editorial-detail-loading"><span className="skeleton skeleton-title"/><span className="skeleton skeleton-media"/></div>
      : error || !item ? <div className="container"><p className="admin-alert error">{error || "محتوا پیدا نشد."}</p><a className="text-link" href={kind === "news" ? "/news/" : "/events/"}>{labels.back}</a></div>
      : <article className="container editorial-detail">
        <a className="text-link" href={kind === "news" ? "/news/" : "/events/"}>← {labels.back} · {kind === "news" ? labels.news : labels.event}</a>
        <header><span className="eyebrow">{kind === "news" ? labels.detailNews : labels.detailEvent}</span><h1>{item.title}</h1>
          {date && <time dateTime={date}>{formatPersianDate(date)}</time>}{item.summary && <p className="editorial-detail-summary">{item.summary}</p>}</header>
        {item.featuredImageUrl && <img className="editorial-detail-image" src={item.featuredImageUrl} alt={item.title}/>}
        <div className="editorial-detail-body">{item.body}</div>
        {kind === "news" ? <div className="editorial-detail-meta">{item.author && <span>{labels.author}: {item.author}</span>}{item.tags && <span>{labels.tags}: {item.tags}</span>}</div>
        : <div className="editorial-detail-meta">
          {item.endDateTime && <span>{labels.end}: {formatPersianDate(item.endDateTime)}</span>}
          {item.location && <span>{labels.location}: {item.location}</span>}
          {item.eventMode && <span>{labels.mode}: {item.eventMode}</span>}
          {item.organizer && <span>{labels.organizer}: {item.organizer}</span>}
          {item.registrationUrl && <a className="btn btn-primary" href={item.registrationUrl} target="_blank" rel="noreferrer">{labels.register}</a>}
        </div>}
      </article>}
    </main>
  </SiteChrome>;
}
