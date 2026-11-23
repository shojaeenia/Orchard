"use client";

import { useEffect, useState, type ReactNode } from "react";
import CultureSelector from "./CultureSelector";
import type { SiteContent } from "../lib/site-content";

type MenuItem = { id?: string; fields?: Record<string, any> };
type HomePayload = { site?: { fields?: Record<string, any>; headerMenu?: MenuItem[]; footerMenu?: MenuItem[] } };
const value = (input: any): string => typeof input === "string" ? input : typeof input?.Text === "string" ? input.Text : typeof input?.Value === "string" ? input.Value : "";
const media = (input: any): string => { const path = input?.Paths?.[0] || ""; return path ? (String(path).startsWith("/") ? String(path) : "/media/" + String(path)) : ""; };

export default function SiteChrome({ content, children }: { content: SiteContent | null; children: ReactNode }) {
  const [home, setHome] = useState<HomePayload | null>(null);
  const [account, setAccount] = useState<"guest" | "customer" | "admin">("guest");
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/site/home", { credentials: "same-origin", cache: "no-store" }).then(r => r.ok ? r.json() : null),
      fetch("/api/auth/me", { credentials: "include" }).then(r => r.ok ? r.json() : null).catch(() => null)
    ]).then(([payload, user]) => {
      if (!active) return;
      setHome(payload);
      if (user) setAccount((user.roles || []).some((role: string) => ["Administrator", "SiteManager"].includes(role)) ? "admin" : "customer");
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const site = home?.site?.fields || {};
  const read = (name: string, fallback = "") => value(site[name]) || fallback;
  const navigation = (home?.site?.headerMenu || []).map((item, index) => ({ id: item.id || String(index), label: value(item.fields?.Label), url: value(item.fields?.Url), target: value(item.fields?.Target) })).filter(item => item.label && item.url);
  const footerLinks = (home?.site?.footerMenu || []).map((item, index) => ({ id: item.id || String(index), label: value(item.fields?.Label), url: value(item.fields?.Url) })).filter(item => item.label && item.url);
  const social = [["in", read("LinkedInUrl")], ["◎", read("InstagramUrl")], ["◉", read("TelegramUrl")], ["f", read("FacebookUrl")], ["𝕏", read("XUrl")]].filter(item => item[1]);
  const logo = media(site.Logo);
  const accountUrl = account === "admin" ? "/management/" : account === "customer" ? "/profile/" : "/login/";
  const accountLabel = account === "admin" ? "مدیریت" : account === "customer" ? "حساب کاربری" : (content?.loginLabel || "ورود");
  return <>
    <div className="site-header-shell">
    <div className="top-strip"><div className="container strip-inner"><span>✉ {read("Email")}</span><span>☎ {read("Phone")}</span><span className="strip-social">{social.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}&nbsp;&nbsp;</a>)}</span></div></div>
    <header className="main-header"><div className="container nav-inner">
      <a className="brand" href="/">{logo ? <img className="brand-logo" src={logo} alt={read("BrandName")}/> : <span className="brand-mark">N</span>}<span>{read("BrandName", content?.brandName || "")}</span></a>
      <nav>{navigation.map(item => <a key={item.id} href={item.url} target={item.target || "_self"}>{item.label}</a>)}</nav>
      <div className="nav-actions">{content && <CultureSelector cultureTag={content.cultureTag} supportedCultures={content.supportedCultures} label={content.authLanguageLabel}/>}
        <a className="login-link" href={accountUrl}>{accountLabel}</a><a className="orders-link" href="/orders/">{content?.ordersLabel || "سفارش‌ها"}</a>
      </div>
    </div></header>
    </div>
    {children}
    <footer className="footer"><div className="container footer-main">
      <div className="footer-brand"><a className="brand" href="/">{logo ? <img className="brand-logo" src={logo} alt={read("BrandName")}/> : <span className="brand-mark">N</span>}<span>{read("BrandName", content?.brandName || "")}</span></a><p>{read("Tagline")}</p><div className="social-links">{social.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}</div></div>
      <div><h4>{read("QuickLinksLabel", "دسترسی سریع")}</h4>{(footerLinks.length ? footerLinks : navigation).map(item => <a key={item.id} href={item.url}>{item.label}</a>)}</div>
      <div><h4>{read("Contact", "ارتباط با ما")}</h4><p>{read("Address")}</p><p>{read("Phone")}</p><p>{read("Email")}</p></div>
      <div><h4>{read("CustomerAccessLabel", "دسترسی مشتریان")}</h4><a href="/login/">{content?.loginLabel || "ورود"}</a><a href="/orders/">{content?.ordersLabel || "سفارش‌ها"}</a><a href="/profile/">{content?.profileTitle || "پروفایل"}</a></div>
    </div><div className="container footer-bottom"><span>© {new Date().getFullYear()} {read("BrandName", content?.brandName || "")}. {read("FooterText")}</span></div></footer>
  </>;
}
