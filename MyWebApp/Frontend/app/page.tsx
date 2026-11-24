"use client";
import { FormEvent, useEffect, useState } from "react";
import CultureSelector from "../components/CultureSelector";
import { readOrderCart, writeOrderCart, type OrderCart } from "../lib/order-cart";

type CmsItem = { id: string; contentType?: string; displayText?: string; fields?: Record<string, any>; items?: CmsItem[]; contentCulture?: string };
type HomePayload = { culture: string; page?: { seoTitle?: string; seoDescription?: string }; site?: { fields: Record<string, any>; headerMenu?: CmsItem[]; footerMenu?: CmsItem[] }; sections: CmsItem[]; products: CmsItem[]; testimonials: CmsItem[] };
const field = (value: any): string => typeof value === "string" ? value : typeof value?.Text === "string" ? value.Text : typeof value?.text === "string" ? value.text : typeof value?.Value === "string" ? value.Value : "";
const media = (value: any): string => {
  const path = value?.Paths?.[0] || "";
  return path ? (String(path).startsWith("/") ? String(path) : "/media/" + String(path)) : "";
};
const sectionId: Record<string, string> = {
  HeroSection: "home", AboutSection: "about", ProductShowcaseSection: "products",
  GallerySection: "gallery", TestimonialsSection: "testimonials", ContactSection: "contact",
  ServicesSection: "services", ApproachSection: "approach", CallToActionSection: "call-to-action"
};

export default function HomePage() {
  const [payload, setPayload] = useState<HomePayload | null>(null);
  const [uiResources, setUiResources] = useState<Record<string, string>>({});
  const [culture, setCulture] = useState("");
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  const [supportedCultures, setSupportedCultures] = useState<string[]>([]);
  const [account, setAccount] = useState<"guest" | "customer" | "admin">("guest");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState("teal");
  const [activeSection, setActiveSection] = useState("home");
  const [activeSlide, setActiveSlide] = useState(0);
  const [orderCart, setOrderCart] = useState<OrderCart>({});

  useEffect(() => {
    setOrderCart(readOrderCart());
    try {
      const savedTheme = window.localStorage.getItem("mywebapp.site-theme");
      if (savedTheme && ["teal", "blue", "orange", "red", "burgundy", "indigo"].includes(savedTheme)) { setTheme(savedTheme); document.documentElement.dataset.theme = savedTheme; }
    } catch { /* Theme selection remains usable when browser storage is unavailable. */ }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const pathCulture = window.location.pathname.split("/").filter(Boolean)[0] || "";
        const cultureResponse = await fetch("/api/site/culture?pathCulture=" + encodeURIComponent(pathCulture), { credentials: "same-origin", cache: "no-store" });
        if (!cultureResponse.ok) throw new Error("Culture lookup failed.");
        const cultureData = await cultureResponse.json();
        const selectedCulture = cultureData.culture;
        if (!selectedCulture) throw new Error("The server did not resolve an active culture.");
        if (cultureData.direction !== "rtl" && cultureData.direction !== "ltr") throw new Error("The server did not provide a valid text direction.");
        if (!Array.isArray(cultureData.supportedCultures) || !cultureData.supportedCultures.includes(selectedCulture)) throw new Error("The server did not provide a valid supported-culture list.");
        const [response, uiResponse] = await Promise.all([
          fetch("/api/site/home", { credentials: "same-origin", cache: "no-store" }),
          fetch("/api/site/ui-resources", { credentials: "same-origin", cache: "no-store" })
        ]);
        if (!response.ok) throw new Error("Homepage content request failed.");
        if (!uiResponse.ok) throw new Error("UI resource request failed.");
        const [home, ui] = await Promise.all([response.json(), uiResponse.json()]);
        const resources = ui?.resources || {};
        if (!active) return;
        const resolvedCulture = home.culture || selectedCulture;
        setCulture(resolvedCulture);
        setSupportedCultures(cultureData.supportedCultures || []);
        setPayload(home);
        setUiResources(resources);
        document.documentElement.lang = resolvedCulture;
        const resolvedDirection = cultureData.direction;
        setDirection(resolvedDirection);
        document.documentElement.dir = resolvedDirection;
        document.title = home.page?.seoTitle || [field(home.site?.fields?.BrandName), field(home.site?.fields?.Tagline)].filter(Boolean).join(" | ");
        const favicon = media(home.site?.fields?.Favicon);
        if (favicon) {
          let icon = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
          if (!icon) { icon = document.createElement("link"); icon.rel = "icon"; document.head.appendChild(icon); }
          icon.href = favicon;
        }
        const meta = document.querySelector('meta[name="description"]');
        if (meta && home.page?.seoDescription) meta.setAttribute("content", home.page.seoDescription);
      } catch (error) {
        console.error("Failed to load culture-resolved homepage content.", error);
      }
    })();
    fetch("/api/auth/me", { credentials: "include" }).then(r => r.ok ? r.json() : null).then(user => {
      if (active && user) setAccount((user.roles || []).some((x: string) => ["Administrator", "SiteManager"].includes(x)) ? "admin" : "customer");
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  function updateOrderCart(productId: string, quantity: number) {
    setOrderCart(current => {
      const next = { ...current };
      if (quantity <= 0) delete next[productId];
      else next[productId] = Math.min(1000, Math.floor(quantity));
      writeOrderCart(next);
      return next;
    });
  }

  const site = payload?.site?.fields || {};
  function changeTheme(nextTheme: string) {
    if (!["teal", "blue", "orange", "red", "burgundy", "indigo"].includes(nextTheme)) return;
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try { window.localStorage.setItem("mywebapp.site-theme", nextTheme); } catch { /* Keep the selected theme for this page session. */ }
  }
  const read = (name: string, fallback = "") => {
    const key = name.charAt(0).toLowerCase() + name.slice(1);
    return uiResources[key] || field(site[name]) || fallback;
  };
  const rtl = direction === "rtl";
  const navigation = (payload?.site?.headerMenu || []).map(item => ({
    label: field(item.fields?.Label), url: field(item.fields?.Url), target: field(item.fields?.Target)
  })).filter(item => item.label && item.url);
  const footerItems = (payload?.site?.footerMenu || []).map(item => ({
    id: item.id, label: field(item.fields?.Label), url: field(item.fields?.Url)
  })).filter(item => item.label && item.url);
  const footerLinks = footerItems.length ? footerItems : navigation.map((item, index) => ({ id: String(index), label: item.label, url: item.url }));
  const slides = payload?.sections.find(x => x.contentType === "HeroSection")?.items || [];
  const go = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const onScroll = () => {
      const stripHeight = document.querySelector(".top-strip")?.getBoundingClientRect().height || 38;
      setScrolled(window.scrollY >= 50);
      const ids = (payload?.sections || [])
        .map(section => sectionId[section.contentType || ""] || section.contentType?.toLowerCase() || "")
        .filter(Boolean);
      const current = ids.reduce((selected, id) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top <= window.innerHeight * .45 ? id : selected;
      }, ids[0] || "home");
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [payload?.sections]);

  useEffect(() => {
    if (!payload || typeof IntersectionObserver === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("home-reveal-ready");
    const counters = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const shell = entry.target as HTMLElement;
        shell.classList.add("is-visible");
        shell.querySelectorAll<HTMLElement>("[data-counter]").forEach(element => {
          if (counters.has(element)) return;
          counters.add(element);
          const target = Number(element.dataset.counter);
          if (!Number.isFinite(target)) return;
          if (reducedMotion) { element.textContent = Math.round(target).toLocaleString(); return; }
          const duration = 1400;
          const started = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - started) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            element.textContent = Math.round(target * eased).toLocaleString();
            if (progress < 1) window.requestAnimationFrame(tick);
          };
          window.requestAnimationFrame(tick);
        });
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    const shells = Array.from(document.querySelectorAll<HTMLElement>(".home-section-shell"));
    shells.forEach((shell, index) => {
      if (index === 0) shell.classList.add("is-visible");
      else observer.observe(shell);
    });
    return () => { observer.disconnect(); document.documentElement.classList.remove("home-reveal-ready"); };
  }, [payload]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setActiveSlide(value => (value + 1) % slides.length), 7000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  async function sendContact(event: FormEvent) {
    event.preventDefault();
    setContactBusy(true);
    setContactMessage("");
    try {
      const response = await fetch("/api/site/contact", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, website: "" })
      });
      if (!response.ok) throw new Error("Contact request failed.");
      setContact({ name: "", email: "", phone: "", subject: "", message: "" });
      setContactMessage(read("MessageSent", "پیام شما با موفقیت ارسال شد."));
    } catch {
      setContactMessage(read("MessageError", "ارسال پیام انجام نشد."));
    } finally {
      setContactBusy(false);
    }
  }

  function renderSection(section: CmsItem) {
    const f = section.fields || {};
    const items = section.items || [];
    const id = sectionId[section.contentType || ""] || section.contentType?.toLowerCase() || "section";
    if (section.contentType === "HeroSection") {
      const slide = items[activeSlide] || items[0];
      const sf = slide?.fields || {};
      return <section id="home" className="hero" key={section.id}>
        {items.map((item, index) => {
          const x = item.fields || {};
          const image = media(x.Media);
          return <div key={item.id} className={"hero-slide " + (index === activeSlide ? "visible " : "") + "effect-" + (field(x.Animation) || field(x.TransitionEffect) || "none")}
            style={field(x.MediaType) !== "video" && image ? { backgroundImage: 'linear-gradient(90deg, var(--hero-overlay-start), var(--hero-overlay-end)), url("' + image + '")' } : {}}>
            {field(x.MediaType) === "video" && image && <video className="hero-video" autoPlay muted loop playsInline poster={media(x.Poster)}><source src={image}/></video>}
          </div>;
        })}
        <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
        {slide && <div className={"container hero-content pos-" + (field(sf.TextPosition) || "right")} key={slide.id}>
          <span className="eyebrow light">{field(sf.Eyebrow)}</span><h1>{field(sf.Title)}<br/><span>{field(sf.Subtitle)}</span></h1><p>{field(sf.Description)}</p>
          <div className="hero-buttons">
            <a className="btn btn-primary" href={field(sf.PrimaryButtonUrl) || "/products/"}>{field(sf.PrimaryButtonLabel) || read("HeroCta")} <span>←</span></a>
            {field(sf.SecondaryButtonLabel) ? <a className="play-link" href={field(sf.SecondaryButtonUrl) || "#about"}><span className="play-icon">▶</span>{field(sf.SecondaryButtonLabel)}</a> : <button className="play-link" onClick={() => go("about")}><span className="play-icon">▶</span>{read("More")}</button>}
          </div>
        </div>}
        <div className="container hero-bottom"><div className="slide-count"><b>0{activeSlide + 1}</b><span/>0{items.length}</div>
          <div className="slide-dots">{items.map((item, index) => <button key={item.id} aria-label={"slide " + (index + 1)} className={index === activeSlide ? "selected" : ""} onClick={() => setActiveSlide(index)}/>)}</div>
        </div>
      </section>;
    }
    if (section.contentType === "ServicesSection") {
      return <section id="services" className="section services-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2></div></div>
        <div className="services-grid">{items.map(item => <article className="service-card" key={item.id}>
          <div className="service-icon">{field(item.fields?.Icon) || "◈"}</div><h3>{field(item.fields?.Title)}</h3><p>{field(item.fields?.Description)}</p>
        </article>)}</div>
      </div></section>;
    }
    if (section.contentType === "ApproachSection") {
      const background = media(f.BackgroundImage);
      return <section id="approach" className="parallax-band" key={section.id}>
        <div className="parallax-bg" style={background ? { backgroundImage: 'url("' + background + '")' } : undefined}/><div className="parallax-shade"/>
        <div className="container parallax-content"><span className="eyebrow light">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Body)}</p></div>
      </section>;
    }
    if (section.contentType === "CallToActionSection") {
      return <section className="cta-band" id="call-to-action" key={section.id}><div className="container cta-inner">
        <div><span className="eyebrow light">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Body)}</p></div>
        <a className="btn btn-white" href={field(f.ButtonUrl) || "/orders/"}>{field(f.ButtonLabel)} <span>←</span></a>
      </div></section>;
    }
    if (section.contentType === "AboutSection") {
      return <section id="about" className="section about-section" key={section.id}><div className="container about-grid">
        <div className="about-visual"><div className="about-photo" style={media(f.Image) ? { backgroundImage: 'url("' + media(f.Image) + '")' } : undefined}/><div className="experience-card"><strong data-counter={field(f.ExperienceYears)}>{Number(field(f.ExperienceYears)) ? "0" : field(f.ExperienceYears)}</strong><span>{field(f.ExperienceLabel)}</span></div><div className="visual-outline"/></div>
        <div className="about-copy"><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><div className="accent-line"/><p>{field(f.Body)}</p>
          <div className="feature-list"><div><span>✓</span><b>{field(f.Feature1Title)}</b><small>{field(f.Feature1Text)}</small></div><div><span>✓</span><b>{field(f.Feature2Title)}</b><small>{field(f.Feature2Text)}</small></div></div>
          <a className="text-link" href="#contact">{read("More")} <span>←</span></a></div>
      </div></section>;
    }
    if (section.contentType === "ProductShowcaseSection") {
      return <section id="products" className="section products-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div><a className="text-link" href="/products/">{read("More")} <span>←</span></a></div>
        <div className="product-grid">{items.map((item, index) => <article className="product-card" key={item.id}>
          {media(item.fields?.PrimaryImage) ? <img className="catalog-image" src={media(item.fields?.PrimaryImage)} alt={item.displayText || ""}/> : <div className="product-icon">◈</div>}
          <span className="card-index">0{index + 1}</span><h3>{item.displayText}</h3><p>{field(item.fields?.Summary) || field(item.fields?.Description)}</p>
          <a href={"/products/#product-" + item.id} aria-label={read("ProductDetailsLabel")}>↗</a>
          <div className="catalog-cart-actions" aria-label="Product order quantity">
            {(orderCart[item.id] || 0) > 0 ? <>
              <button type="button" aria-label="Decrease quantity" onClick={() => updateOrderCart(item.id, (orderCart[item.id] || 0) - 1)}>−</button>
              <output aria-live="polite">{orderCart[item.id]}</output>
              <button type="button" aria-label="Increase quantity" onClick={() => updateOrderCart(item.id, (orderCart[item.id] || 0) + 1)}>+</button>
              <button type="button" className="cart-remove" aria-label="Remove from cart" onClick={() => updateOrderCart(item.id, 0)}>×</button>
            </> : <button type="button" className="cart-add" onClick={() => updateOrderCart(item.id, 1)}>{read("catalogOrderButton", "افزودن به سفارش")}</button>}
          </div></article>)}</div>
        {items.length === 0 && <p className="empty-state">{read("ProductsEmpty")}</p>}
      </div></section>;
    }
    if (section.contentType === "GallerySection") {
      const images = (f.Images?.Paths || []).map((path: string) => path.startsWith("/") ? path : "/media/" + path);
      return <section id="gallery" className="section gallery-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{read("Gallery")}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div></div>
        <div className="gallery-grid">{images.map((src: string, index: number) => <img key={src + index} src={src} alt={field(f.Title)}/>)}</div>
      </div></section>;
    }
    if (section.contentType === "TestimonialsSection") {
      return <section id="testimonials" className="section testimonials-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow) || field(f.Title)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div></div>
        {items.length ? <div className="testimonial-grid">{items.map(item => <article className="testimonial-card" key={item.id}>
          <div className="testimonial-stars">{"★".repeat(Math.max(0, Math.min(5, Number(field(item.fields?.Rating)) || 0)))}</div>
          <blockquote>{field(item.fields?.Quote)}</blockquote><b>{field(item.fields?.CustomerName) || item.displayText}</b><small>{field(item.fields?.Role)}</small>
        </article>)}</div> : <p className="empty-state">{read("TestimonialsEmpty")}</p>}
      </div></section>;
    }
    if (section.contentType === "ContactSection") {
      return <section id="contact" className="section contact-section" key={section.id}><div className="container contact-grid">
        <div><span className="eyebrow">{field(f.Title)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p>
          <div className="contact-detail"><span>⌖</span><div><b>{read("AddressLabel")}</b><small>{field(f.Address) || read("Address")}</small></div></div>
          <div className="contact-detail"><span>☎</span><div><b>{read("PhoneLabel")}</b><small>{field(f.Phone) || read("Phone")}</small></div></div>
          <div className="contact-detail"><span>✉</span><div><b>{read("EmailLabel")}</b><small>{field(f.Email) || read("Email")}</small></div></div>
        </div>
        <form className="contact-form" onSubmit={sendContact}><div className="form-row">
          <input required placeholder={read("NamePlaceholder")} value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })}/>
          <input required type="email" placeholder={read("EmailPlaceholder")} value={contact.email} onChange={e => setContact({ ...contact, email: e.target.value })}/>
        </div><input placeholder={read("PhonePlaceholder")} value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })}/>
          <input placeholder={read("SubjectPlaceholder")} value={contact.subject} onChange={e => setContact({ ...contact, subject: e.target.value })}/>
          <textarea required rows={5} placeholder={read("MessagePlaceholder")} value={contact.message} onChange={e => setContact({ ...contact, message: e.target.value })}/>
          <button className="btn btn-primary" type="submit" disabled={contactBusy}>{contactBusy ? "..." : read("Send")} <span>←</span></button>
          {contactMessage && <small className="form-hint">{contactMessage}</small>}
        </form>
      </div></section>;
    }
    return <section id={id} className="section" key={section.id}><div className="container"><h2>{field(f.Title) || section.displayText}</h2><p>{field(f.Description) || field(f.Body)}</p></div></section>;
  }

  const social = [["in", read("LinkedInUrl")], ["◎", read("InstagramUrl")], ["◉", read("TelegramUrl")], ["f", read("FacebookUrl")], ["𝕏", read("XUrl")]].filter(x => x[1]);
  const logoUrl = media(site.Logo);

  return <main dir={rtl ? "rtl" : "ltr"} data-theme={theme} className={(rtl ? "site rtl" : "site ltr") + (!payload ? " home-loading" : "") + (scrolled ? " is-scrolled" : "")} aria-busy={!payload}>
    <div className="top-strip"><div className="container strip-inner">{payload ? <><span>✉ {read("Email")}</span><span>☎ {read("Phone")}</span><span className="strip-social">{social.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}&nbsp;&nbsp;</a>)}</span><div className="strip-controls">{payload && <><label className="theme-selector"><span>رنگ</span><select aria-label="انتخاب تم رنگی" value={theme} onChange={event => changeTheme(event.target.value)}><option value="teal">سبز فیروزه‌ای</option><option value="blue">آبی نفتی</option><option value="orange">نارنجی مدرن</option><option value="red">قرمز مدرن</option><option value="burgundy">عنابی و زرشکی</option><option value="indigo">بنفش نیلی</option></select></label><CultureSelector cultureTag={culture} supportedCultures={supportedCultures} label={uiResources.authLanguageLabel || "زبان"} /></>}</div></> : <><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-line skeleton-medium"/><span className="skeleton skeleton-line skeleton-short"/></>}</div></div>
    <header className={scrolled ? "main-header compact" : "main-header"}><div className="container nav-inner">
      <a className="brand" href="#home">{media(site.Logo) ? <img className="brand-logo" src={media(site.Logo)} alt={read("BrandName")}/> : <span className="brand-mark">N</span>}<span>{payload ? read("BrandName") : <span className="skeleton skeleton-line skeleton-medium"/>}</span></a>
      <nav className={mobileMenu ? "mobile-open" : ""}>{payload ? navigation.map((item, index) => { const id = item.url.startsWith("#") ? item.url.slice(1) : ""; return <a key={item.url + index} className={activeSection === id ? "nav-active" : ""} href={item.url} target={item.target || "_self"} onClick={() => setMobileMenu(false)}>{item.label}</a>; }) : <><span className="skeleton skeleton-line"/><span className="skeleton skeleton-line"/><span className="skeleton skeleton-line"/></>}</nav>
      <div className="nav-actions">
        {payload ? <><a className="login-link" href={account === "admin" ? "/management/" : account === "customer" ? "/profile/" : "/login/"}>{account === "admin" ? read("AdminLabel") : account === "customer" ? read("AccountLabel") : read("LoginLabel")}</a><a className="orders-link" href="/orders/">{read("OrdersLabel")}</a></> : <><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-line skeleton-short"/></>}<button className="menu-toggle" aria-label={read("MenuLabel")} aria-expanded={mobileMenu} onClick={() => setMobileMenu(!mobileMenu)}>☰</button>
      </div>
    </div></header>
    {payload ? payload.sections.map((section, index) => {
      const next = payload.sections[index + 1];
      const nextId = next ? (sectionId[next.contentType || ""] || next.contentType?.toLowerCase() || "") : "";
      const nextLabel = next?.displayText || nextId;
      return <div className="home-section-shell" key={section.id}>
        {renderSection(section)}
        {index === 0 && nextId && <button type="button" className="home-next-section" aria-label={"Next section: " + nextLabel} title={nextLabel} onClick={() => go(nextId)}><span aria-hidden="true" className="chevrons-down"><i/><i/></span></button>}
      </div>;
    }) : <div className="home-skeleton-content" aria-label="Loading homepage content"><section className="home-skeleton-hero"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title"/><span className="skeleton skeleton-title skeleton-medium"/><span className="skeleton skeleton-line skeleton-medium"/><span className="skeleton skeleton-line skeleton-short"/><div className="home-skeleton-actions"><span className="skeleton"/><span className="skeleton"/></div></div></section><section className="section"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title home-skeleton-heading"/><div className="services-grid">{Array.from({length:3},(_,i)=><article className="service-card" key={i}><span className="skeleton skeleton-media"/><span className="skeleton skeleton-line skeleton-medium"/><span className="skeleton skeleton-line"/></article>)}</div></div></section><section className="section"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title home-skeleton-heading"/><div className="product-grid">{Array.from({length:3},(_,i)=><article className="product-card skeleton-card" key={i}><span className="skeleton skeleton-media"/><span className="skeleton skeleton-line skeleton-title"/><span className="skeleton skeleton-line"/></article>)}</div></div></section></div>}
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <a className="brand" href="#home">
            {logoUrl ? (
              <img className="brand-logo" src={logoUrl} alt={read("BrandName")} />
            ) : (
              <span className="brand-mark">N</span>
            )}
            <span>
              {payload ? read("BrandName") : <span className="skeleton skeleton-line skeleton-medium" />}
            </span>
          </a>
          <p>{payload ? read("Tagline") : <span className="skeleton skeleton-line" />}</p>
          <div className="social-links">
            {social.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>
            ))}
          </div>
        </div>
        <div>
          <h4>{payload ? read("QuickLinksLabel") : <span className="skeleton skeleton-line skeleton-medium" />}</h4>
          {payload ? footerLinks.map(item => (
            <a key={item.id} href={item.url}>{item.label}</a>
          )) : (
            <>
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line" />
            </>
          )}
        </div>
        <div>
          <h4>{payload ? read("Contact") : <span className="skeleton skeleton-line skeleton-medium" />}</h4>
          {payload ? (
            <>
              <p>{read("Address")}</p>
              <p>{read("Phone")}</p>
              <p>{read("Email")}</p>
            </>
          ) : (
            <>
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line skeleton-short" />
            </>
          )}
        </div>
        <div>
          <h4>{payload ? read("CustomerAccessLabel") : <span className="skeleton skeleton-line skeleton-medium" />}</h4>
          {payload ? (
            <>
              <a href="/login/">{read("LoginLabel")}</a>
              <a href="/orders/">{read("OrdersLabel")}</a>
              <a href="/profile/">{read("OrderHistoryLabel")}</a>
              <a href="/management/">{read("FooterManagementLabel")}</a>
            </>
          ) : (
            <>
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line" />
              <span className="skeleton skeleton-line" />
            </>
          )}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {read("BrandName")}. {read("FooterText")}</span>
        <a href="/management/">{read("FooterManagementLabel")}</a>
      </div>
    </footer>
    <aside className="section-rail">{(payload?.sections || []).map(section => { const id = sectionId[section.contentType || ""] || ""; return id ? <button key={section.id} aria-label={id} title={section.displayText || id} className={activeSection === id ? "active" : ""} onClick={() => go(id)}/> : null; })}</aside>
    <button className={"back-top " + (scrolled ? "shown" : "")} aria-label={read("BackToTopLabel")} onClick={() => go("home")}>↑</button>
  </main>;
}
