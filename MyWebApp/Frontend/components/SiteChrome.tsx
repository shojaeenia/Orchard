"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import CultureSelector from "./CultureSelector";
import ThemeSelector from "./ThemeSelector";
import type { SiteContent } from "../lib/site-content";

type MenuItem = { id?: string; fields?: Record<string, any> };
type HomePayload = { site?: { fields?: Record<string, any>; headerMenu?: MenuItem[]; footerMenu?: MenuItem[] } };
const value = (input: any): string => typeof input === "string" ? input : typeof input?.Text === "string" ? input.Text : typeof input?.text === "string" ? input.text : typeof input?.Value === "string" ? input.Value : "";
const media = (input: any): string => { const path = input?.Paths?.[0] || ""; return path ? (String(path).startsWith("/") ? String(path) : "/media/" + String(path)) : ""; };

type Props = {
  content: SiteContent | null;
  children: ReactNode;
  homePayload?: HomePayload | null;
  activeSection?: string;
  heroPinned?: boolean;
  onHomeNavigate?: (id: string) => void;
  homeOverlay?: boolean;
  topControls?: ReactNode;
  direction?: string;
  uiLabels?: Record<string, string>;
  className?: string;
};

export default function SiteChrome({
  content,
  children,
  homePayload,
  activeSection,
  heroPinned = false,
  onHomeNavigate,
  homeOverlay = false,
  topControls,
  direction,
  uiLabels,
  className = ""
}: Props) {
  const [home, setHome] = useState<HomePayload | null>(homePayload ?? content?.siteChrome ?? null);
  const [account, setAccount] = useState<"guest" | "customer" | "admin">("guest");
  const [compact, setCompact] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ products: any[]; news: any[]; events: any[] }>({ products: [], news: [], events: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [pathname, setPathname] = useState("/");
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (homePayload !== undefined) {
      setHome(homePayload);
      return;
    }
    if (content?.siteChrome) {
      setHome(content.siteChrome);
      return;
    }
    if (content === null) return;
    let active = true;
    fetch("/api/site/home", { credentials: "same-origin", cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(payload => { if (active) setHome(payload); })
      .catch(() => {});
    return () => { active = false; };
  }, [homePayload, content]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then(response => response.ok ? response.json() : null)
      .then(user => {
        if (!active || !user) return;
        setAccount((user.roles || []).some((role: string) => ["Administrator", "SiteManager"].includes(role)) ? "admin" : "customer");
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setPathname(window.location.pathname.replace(/\/$/, "") || "/");
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => searchInputRef.current?.focus(), 0);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setSearchOpen(false); setSearchQuery(""); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      searchButtonRef.current?.focus();
    };
  }, [searchOpen]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!searchOpen || query.length < 3) {
      setSearchResults({ products: [], news: [], events: [] });
      setSearchLoading(false);
      setSearchError("");
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      setSearchError("");
      try {
        const response = await fetch("/api/site/search?q=" + encodeURIComponent(query), {
          credentials: "same-origin", cache: "no-store", signal: controller.signal
        });
        if (!response.ok) throw new Error("جستجو با خطا روبه‌رو شد.");
        const payload = await response.json();
        if (!controller.signal.aborted) setSearchResults({
          products: Array.isArray(payload.products) ? payload.products : [],
          news: Array.isArray(payload.news) ? payload.news : [],
          events: Array.isArray(payload.events) ? payload.events : []
        });
      } catch (error) {
        if (!controller.signal.aborted) setSearchError(error instanceof Error ? error.message : "جستجو با خطا روبه‌رو شد.");
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false);
      }
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [searchOpen, searchQuery]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setMobileMenu(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenu(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const keepExpandedForHero = homeOverlay && (heroPinned || activeSection === "home");
      setCompact(window.scrollY >= 50 && !keepExpandedForHero);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [homeOverlay, heroPinned, activeSection]);

  const site = home?.site?.fields || {};
  const read = (name: string, fallback = "") => {
    const key = name.charAt(0).toLowerCase() + name.slice(1);
    return uiLabels?.[key] || value(site[name]) || fallback;
  };
  const navigation = (home?.site?.headerMenu || []).map((item, index) => ({
    id: item.id || String(index),
    label: value(item.fields?.Label),
    url: value(item.fields?.Url),
    target: value(item.fields?.Target)
  })).filter(item => item.label && item.url);
  const footerLinks = (home?.site?.footerMenu || []).map((item, index) => ({
    id: item.id || String(index),
    label: value(item.fields?.Label),
    url: value(item.fields?.Url)
  })).filter(item => item.label && item.url);
  const social = [["in", read("LinkedInUrl")], ["◎", read("InstagramUrl")], ["◉", read("TelegramUrl")], ["f", read("FacebookUrl")], ["𝕏", read("XUrl")]].filter(item => item[1]);
  const logo = media(site.Logo);
  const accountUrl = account === "admin" ? "/management/" : account === "customer" ? "/profile/" : "/login/";
  const accountLabel = account === "admin" ? read("AdminLabel", "مدیریت") : account === "customer" ? read("AccountLabel", content?.profileTitle || "حساب کاربری") : read("LoginLabel", content?.loginLabel || "ورود");
  const culturePrefix = pathname.match(/^\/(fa|en|ar)(?=\/|$)/i)?.[0] || "";
  const isHomePath = pathname === "/" || pathname.toLowerCase() === culturePrefix.toLowerCase();
  const resolveNavUrl = (url: string) => url.startsWith("#") && !isHomePath ? culturePrefix + "/" + url : url;
  const navigateHomeAnchor = (event: MouseEvent<HTMLAnchorElement>, url: string) => {
    if (!homeOverlay || !url.startsWith("#")) return;
    const target = document.getElementById(url.slice(1));
    if (!target) return;
    event.preventDefault();
    if (onHomeNavigate) {
      onHomeNavigate(url.slice(1));
      return;
    }
    const shell = target.closest<HTMLElement>(".home-section-shell");
    const destination = shell || target;
    const top = Math.max(0, window.scrollY + destination.getBoundingClientRect().top);
    window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const navClass = (url: string) => activeSection && url.startsWith("#") && url.slice(1) === activeSection ? "nav-active" : "";
  const routeLabels: Record<string, string> = {
    about: read("navAbout", "درباره ما"), news: read("navNews", "اخبار"), events: read("navEvents", "رویدادها"),
    products: read("navProducts", "محصولات"), orders: read("OrdersLabel", "سفارش‌ها"),
    profile: read("AccountLabel", "حساب کاربری"), login: read("LoginLabel", "ورود"),
    register: read("RegisterLabel", "ثبت‌نام"), "change-password": read("ProfileChangePassword", "تغییر رمز")
  };
  const crumbSegments = pathname.split("/").filter(Boolean).filter(segment => !["fa", "en", "ar"].includes(segment.toLowerCase()));
  const breadcrumbs = crumbSegments.map((segment, index) => ({
    href: culturePrefix + "/" + crumbSegments.slice(0, index + 1).join("/") + "/",
    label: routeLabels[segment.toLowerCase()] || decodeURIComponent(segment).replace(/[-_]/g, " ")
  }));

  return (
    <div className={["site", "public-site", className, homeOverlay ? "home-site" : ""].filter(Boolean).join(" ")} dir={direction || content?.direction || "rtl"}>
      <div className={"site-header-stack" + (homeOverlay ? " home-overlay" : "") + (compact ? " is-compact" : "")}>
        <header ref={headerRef} className={"main-header nav-header" + (compact ? " compact" : "")}>
          <div className="container nav-inner">
            <a className="brand" href={culturePrefix ? culturePrefix + "/" : "/"}>
              {logo ? <img className="brand-logo" src={logo} alt={read("BrandName")} /> : <span className="brand-mark">N</span>}
              <span>{read("BrandName", content?.brandName || "NewCms")}</span>
            </a>
            <nav className="nav-primary-links" aria-label={read("MainNavigationLabel", "منوی اصلی")}>
              {navigation.map(item => <a key={item.id} href={resolveNavUrl(item.url)} target={item.target || "_self"} className={navClass(item.url)} onClick={event => navigateHomeAnchor(event, item.url)}>{item.label}</a>)}
            </nav>
            <div className="nav-inline-controls">
              {topControls || <>
                <ThemeSelector />
                {content && <CultureSelector cultureTag={content.cultureTag} supportedCultures={content.supportedCultures} label={content.authLanguageLabel} />}
              </>}
            </div>
            <div className="nav-actions">
              {account === "customer" && <a className="profile-password-link" href="/change-password/">{read("ProfileChangePassword", content?.profileChangePassword || "تغییر رمز")}</a>}
              <a className="login-link" href={accountUrl}>{accountLabel}</a>
              <a className="orders-link" href="/orders/">{read("OrdersLabel", content?.ordersLabel || "سفارش‌ها")}</a>
              <button ref={searchButtonRef} type="button" className={"nav-search-trigger" + (searchOpen ? " is-open" : "")} aria-label={read("SearchLabel", "جستجو")} aria-haspopup="dialog" aria-expanded={searchOpen} onClick={() => { setMobileMenu(false); setSearchOpen(true); }}><span aria-hidden="true">⌕</span><span className="nav-search-label">{read("SearchLabel", "جستجو")}</span></button>
              <button type="button" className="menu-toggle" aria-label={read("MenuLabel", "باز کردن منو")} aria-expanded={mobileMenu} aria-controls="nav-mobile-panel" onClick={() => setMobileMenu(open => !open)}><span></span><span></span></button>
            </div>
          </div>
          {mobileMenu && <div id="nav-mobile-panel" className="nav-mobile-panel">
            <nav className="nav-mobile-links" aria-label={read("MainNavigationLabel", "منوی اصلی")}>
              {navigation.map(item => <a key={item.id} href={resolveNavUrl(item.url)} target={item.target || "_self"} className={navClass(item.url)} onClick={event => { navigateHomeAnchor(event, item.url); setMobileMenu(false); }}>{item.label}<span aria-hidden="true">↗</span></a>)}
            </nav>
            <div className="nav-mobile-actions">
              <a href={accountUrl}>{accountLabel}</a>
              <a href="/orders/">{read("OrdersLabel", content?.ordersLabel || "سفارش‌ها")}</a>
              <button type="button" className="nav-search-trigger" onClick={() => { setMobileMenu(false); setSearchOpen(true); }}><span aria-hidden="true">⌕</span>{read("SearchLabel", "جستجو")}</button>
            </div>
            <div className="nav-mobile-utility">
              {topControls || <>
                <ThemeSelector />
                {content && <CultureSelector cultureTag={content.cultureTag} supportedCultures={content.supportedCultures} label={content.authLanguageLabel} />}
              </>}
            </div>
          </div>}
        </header>
      </div>
      {searchOpen && <div className="site-search-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) { setSearchOpen(false); setSearchQuery(""); } }}>
        <section className="site-search-dialog" role="dialog" aria-modal="true" aria-labelledby="site-search-title" dir={direction || content?.direction || "rtl"}>
          <div className="site-search-heading">
            <div><span className="site-search-eyebrow">{read("SearchEyebrow", "جستجوی سایت")}</span><h2 id="site-search-title">{read("SearchTitle", "چه چیزی را جستجو می‌کنید؟")}</h2></div>
            <button type="button" className="site-search-close" aria-label={read("CloseLabel", "بستن")} onClick={() => { setSearchOpen(false); setSearchQuery(""); }}>×</button>
          </div>
          <label className="site-search-input-wrap"><span aria-hidden="true">⌕</span>
            <input ref={searchInputRef} type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder={read("SearchPlaceholder", "عنوان محصول، خبر یا رویداد را وارد کنید")} aria-label={read("SearchTitle", "چه چیزی را جستجو می‌کنید؟")} autoComplete="off"/>
            {searchQuery && <button type="button" aria-label={read("ClearLabel", "پاک کردن")} onClick={() => setSearchQuery("")}>×</button>}
          </label>
          <div className="site-search-content" aria-live="polite" aria-busy={searchLoading}>
            {searchQuery.trim().length < 3 ? <p className="site-search-hint">{read("SearchMinChars", "برای جستجو حداقل ۳ حرف وارد کنید.")}</p>
            : searchLoading ? <p className="site-search-hint">{read("SearchLoading", "در حال جستجو…")}</p>
            : searchError ? <p className="site-search-error" role="alert">{searchError}</p>
            : <>
              {([["products", read("SearchProducts", "محصولات"), searchResults.products], ["news", read("SearchNews", "اخبار"), searchResults.news], ["events", read("SearchEvents", "رویدادها"), searchResults.events]] as [string,string,any[]][]).map(([group,label,items]) => <section className="site-search-group" key={group}>
                <h3>{label}<span>{items.length}</span></h3>
                {items.length ? items.map(item => <a className="site-search-result" key={item.id} href={item.url}>
                  {item.imageUrl ? <img src={item.imageUrl} alt="" loading="lazy"/> : <span className="site-search-result-icon" aria-hidden="true">{group === "products" ? "▱" : group === "news" ? "▤" : "◷"}</span>}
                  <span><strong>{item.title}</strong>{item.summary && <small>{item.summary}</small>}</span><span className="site-search-result-arrow" aria-hidden="true">↗</span>
                </a>) : <p className="site-search-no-group">{read("SearchNoGroup", "موردی یافت نشد")}</p>}
              </section>)}
              {!searchResults.products.length && !searchResults.news.length && !searchResults.events.length && <p className="site-search-hint">{read("SearchEmpty", "نتیجه‌ای برای عبارت واردشده پیدا نشد.")}</p>}
            </>}
          </div>
        </section>
      </div>}
      {!isHomePath && <nav className="site-breadcrumb" aria-label={read("BreadcrumbLabel", "مسیر صفحه")}>
        <div className="container"><a href={culturePrefix ? culturePrefix + "/" : "/"}>{read("navHome", "خانه")}</a>
          {breadcrumbs.map((crumb, index) => <span className="breadcrumb-item" key={crumb.href}>
            <span className="breadcrumb-separator" aria-hidden="true">/</span>
            {index === breadcrumbs.length - 1 ? <span aria-current="page">{crumb.label}</span> : <a href={crumb.href}>{crumb.label}</a>}
          </span>)}
        </div>
      </nav>}
      {children}
      <div className={homeOverlay ? "home-footer-shell" : undefined}>
      <footer className="footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <a className="brand" href="/">
              {logo ? <img className="brand-logo" src={logo} alt={read("BrandName")} /> : <span className="brand-mark">N</span>}
              <span>{read("BrandName", content?.brandName || "NewCms")}</span>
            </a>
            <p>{read("Tagline")}</p>
            <div className="social-links">{social.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}</div>
          </div>
          <div>
            <h4>{read("QuickLinksLabel", "دسترسی سریع")}</h4>
            {(footerLinks.length ? footerLinks : navigation).map(item => <a key={item.id} href={resolveNavUrl(item.url)} onClick={event => navigateHomeAnchor(event, item.url)}>{item.label}</a>)}
          </div>
          <div>
            <h4>{read("Contact", "ارتباط با ما")}</h4>
            <p>{read("Address")}</p><p>{read("Phone")}</p><p>{read("Email")}</p>
          </div>
          <div>
            <h4>{read("CustomerAccessLabel", "دسترسی مشتریان")}</h4>
            <a href="/login/">{read("LoginLabel", content?.loginLabel || "ورود")}</a>
            <a href="/orders/">{read("OrdersLabel", content?.ordersLabel || "سفارش‌ها")}</a>
            <a href="/profile/">{read("OrderHistoryLabel", content?.profileTitle || "پروفایل")}</a>
            <a href="/management/">{read("FooterManagementLabel", "مدیریت")}</a>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {read("BrandName", content?.brandName || "NewCms")}. {read("FooterText")}</span>
          <a href="/management/">{read("FooterManagementLabel", "مدیریت")}</a>
        </div>
      </footer>
      </div>
    </div>
  );
}
