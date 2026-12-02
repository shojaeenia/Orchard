"use client";
import { FormEvent, useEffect, useRef, useState, type CSSProperties } from "react";
import * as LucideIcons from "lucide-react";
import CultureSelector from "../components/CultureSelector";
import SiteChrome from "../components/SiteChrome";
import { formatPersianDate } from "../lib/date-format";
import ThemeSelector from "../components/ThemeSelector";
import { readOrderCart, writeOrderCart, type OrderCart } from "../lib/order-cart";

type CmsFeature = { id: string; label?: string; description?: string; icon?: string; value?: string; valueType?: string; displayType?: string; unit?: string };
type CmsItem = { id: string; contentType?: string; displayText?: string; title?: string; slug?: string; summary?: string; body?: string; featuredImageUrl?: string; publishDate?: string; startDateTime?: string; fields?: Record<string, any>; items?: CmsItem[]; specifications?: CmsFeature[]; contentCulture?: string };
type HomePayload = { culture: string; page?: { seoTitle?: string; seoDescription?: string }; site?: { fields: Record<string, any>; headerMenu?: CmsItem[]; footerMenu?: CmsItem[] }; sections: CmsItem[]; products: CmsItem[]; testimonials: CmsItem[] };
const field = (value: any): string => typeof value === "string" ? value : typeof value?.Html === "string" ? value.Html : typeof value?.Text === "string" ? value.Text : typeof value?.text === "string" ? value.text : typeof value?.Value === "string" ? value.Value : "";
const media = (value: any): string => {
  const raw = typeof value === "string"
    ? value
    : value?.Paths?.[0] ?? value?.paths?.[0] ?? value?.Url ?? value?.url ?? value?.Path ?? value?.path ?? value?.Value ?? "";
  if (typeof raw !== "string" || !raw.trim()) return "";
  const path = raw.trim().split("\\").join("/");
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("//") || path.startsWith("data:")) return path;
  if (path.startsWith("~/")) return "/" + path.slice(2);
  if (path.startsWith("/")) return path;
  return path.startsWith("media/") ? "/" + path : "/media/" + path;
};
const sectionId: Record<string, string> = {
  HeroSection: "home", AboutSection: "about", ProductShowcaseSection: "products",
  GallerySection: "gallery", TestimonialsSection: "testimonials", ContactSection: "contact",
  ServicesSection: "services", ApproachSection: "approach", CallToActionSection: "call-to-action",
  NewsSection: "news", EventsSection: "events", FAQSection: "faq", StatisticsSection: "statistics", BranchesSection: "branches"
};

export default function HomePage() {
  const [payload, setPayload] = useState<HomePayload | null>(null);
  const [uiResources, setUiResources] = useState<Record<string, string>>({});
  const [culture, setCulture] = useState("");
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  const [supportedCultures, setSupportedCultures] = useState<string[]>([]);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactCaptcha, setContactCaptcha] = useState({ token: "", question: "" });
  const [contactCaptchaAnswer, setContactCaptchaAnswer] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [activeSlide, setActiveSlide] = useState(0);
  const activeSlideRef = useRef(0);
  const heroWheelLockRef = useRef(false);
  const heroWheelAccumulatorRef = useRef(0);
  const heroExitStepsRef = useRef(0);
  const heroGateReleasedRef = useRef(false);
  const [orderCart, setOrderCart] = useState<OrderCart>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [galleryActiveIndex, setGalleryActiveIndex] = useState(0);
  const [galleryTransitionDirection, setGalleryTransitionDirection] = useState<"next" | "prev">("next");
  const [productActiveIndex, setProductActiveIndex] = useState(0);
  const [heroEntryDirections, setHeroEntryDirections] = useState(["from-left", "from-right", "from-top", "from-bottom", "from-left", "from-right"]);
  const [heroTextureVariant, setHeroTextureVariant] = useState(0);

  useEffect(() => {
    setHeroEntryDirections(Array.from({ length: 6 }, () => ["from-top", "from-bottom", "from-left", "from-right"][Math.floor(Math.random() * 4)]));
    setHeroTextureVariant(Math.floor(Math.random() * 3));
  }, [activeSlide]);

  useEffect(() => {
    setOrderCart(readOrderCart());
    fetch("/api/captcha").then(response => response.ok ? response.json() : null)
      .then(value => { if (value) setContactCaptcha(value); }).catch(() => {});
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
  const read = (name: string, fallback = "") => {
    const key = name.charAt(0).toLowerCase() + name.slice(1);
    return uiResources[key] || field(site[name]) || fallback;
  };
  const rtl = direction === "rtl";
  const slides = payload?.sections.find(x => x.contentType === "HeroSection")?.items || [];
  const go = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    const shell = target.closest<HTMLElement>(".home-section-shell");
    const shells = Array.from(document.querySelectorAll<HTMLElement>(".home-content > .home-section-shell"));
    const index = shell ? shells.indexOf(shell) : -1;
    const top = index >= 0
      ? shells.slice(0, index).reduce((total, item) => total + item.offsetHeight, 0)
      : Math.max(0, window.scrollY + target.getBoundingClientRect().top);
    window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  useEffect(() => {
    const onScroll = () => {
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
    if (!payload) return;
    const syncScrollSequences = () => {
      const viewport = Math.max(1, window.innerHeight);
      document.querySelectorAll<HTMLElement>("[data-scroll-sequence][data-sequence-count]").forEach(section => {
        const count = Number(section.dataset.sequenceCount) || 0;
        if (count < 1) return;
        const rawIndex = Math.floor((-section.getBoundingClientRect().top + viewport * 0.5) / viewport);
        const index = Math.max(0, Math.min(count - 1, rawIndex));
        if (section.dataset.scrollSequence === "products") {
          setProductActiveIndex(current => current === index ? current : index);
        } else if (section.dataset.scrollSequence === "gallery" && index !== galleryActiveIndex) {
          setGalleryTransitionDirection(index > galleryActiveIndex ? "next" : "prev");
          setGalleryActiveIndex(index);
        }
      });
    };
    syncScrollSequences();
    window.addEventListener("scroll", syncScrollSequences, { passive: true });
    window.addEventListener("resize", syncScrollSequences);
    return () => {
      window.removeEventListener("scroll", syncScrollSequences);
      window.removeEventListener("resize", syncScrollSequences);
    };
  }, [payload, galleryActiveIndex]);

  useEffect(() => {
    if (!payload || typeof IntersectionObserver === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("home-reveal-ready");
    const counters = new WeakSet<Element>();
    const revealTargets = ".about-visual, .about-copy, .feature-list > div, .service-card, .product-card, .editorial-card, .testimonial-card, .kpi-card, .branch-card, .faq-item, .gallery-grid > *, .contact-grid > *, .contact-form, .cta-inner > *";
    const motionModels = ["rise", "slide-left", "slide-right", "scale", "blur"];
    const numberFormat = new Intl.NumberFormat(culture || undefined, { maximumFractionDigits: 2 });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const shell = entry.target as HTMLElement;
        const isHero = shell.querySelector(":scope > section.hero");
        const isApproach = shell.querySelector(":scope > section.parallax-band");
        if (!isHero && !isApproach) {
          shell.querySelectorAll<HTMLElement>(revealTargets).forEach((element, index) => {
            if (element.classList.contains("home-motion-item")) return;
            const model = motionModels[Math.floor(Math.random() * motionModels.length)];
            element.classList.add("home-motion-item", "motion-" + model);
            element.style.setProperty("--motion-delay", Math.min(index * 65, 390) + "ms");
          });
          const entranceDirections = ["from-top", "from-bottom", "from-left", "from-right"];
          shell.querySelectorAll<HTMLElement>(".eyebrow, h2").forEach((heading, index) => {
            if (heading.closest(".hero, .parallax-band") || heading.classList.contains("section-enter")) return;
            heading.classList.add("section-enter", entranceDirections[Math.floor(Math.random() * entranceDirections.length)]);
            heading.style.setProperty("--section-enter-delay", Math.min(index * 65, 260) + "ms");
          });
          window.requestAnimationFrame(() => shell.classList.add("is-visible"));
        } else {
          shell.classList.add("is-visible");
        }
        shell.querySelectorAll<HTMLElement>("[data-counter]").forEach(element => {
          if (counters.has(element)) return;
          counters.add(element);
          const target = Number(element.dataset.counter);
          if (!Number.isFinite(target)) return;
          const suffix = element.dataset.counterSuffix || "";
          if (reducedMotion) { element.textContent = numberFormat.format(target) + suffix; return; }
          const duration = 1500;
          const started = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - started) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            element.textContent = numberFormat.format(target * eased) + suffix;
            if (progress < 1) window.requestAnimationFrame(tick);
          };
          window.requestAnimationFrame(tick);
        });
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    const shells = Array.from(document.querySelectorAll<HTMLElement>(".home-section-shell"));
    shells.forEach((shell, index) => {
      if (index === 0) {
        shell.classList.add("is-visible");
        shell.querySelectorAll<HTMLElement>("[data-counter]").forEach(element => {
          const target = Number(element.dataset.counter);
          if (Number.isFinite(target)) element.textContent = numberFormat.format(target) + (element.dataset.counterSuffix || "");
        });
      } else observer.observe(shell);
    });
    return () => { observer.disconnect(); document.documentElement.classList.remove("home-reveal-ready"); };
  }, [payload, culture]);

  useEffect(() => {
    activeSlideRef.current = activeSlide;
    heroExitStepsRef.current = 0;
    heroWheelAccumulatorRef.current = 0;
    if (activeSlide === 0) heroGateReleasedRef.current = false;
  }, [activeSlide]);

  useEffect(() => {
    if (slides.length < 2) return;
    const onWheel = (event: WheelEvent) => {
      const hero = document.getElementById("home");
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      if (rect.top > 2 || rect.bottom < window.innerHeight * 0.7) return;
      if (event.deltaY === 0) return;
      const direction = Math.sign(event.deltaY);
      if (heroWheelLockRef.current) {
        event.preventDefault();
        return;
      }
      const current = activeSlideRef.current;
      if (direction < 0 && current === 0) {
        if (window.scrollY <= hero.offsetTop + 2) heroGateReleasedRef.current = false;
        return;
      }
      if (direction > 0 && current === slides.length - 1 && heroGateReleasedRef.current) return;

      heroWheelAccumulatorRef.current += event.deltaY;
      if (Math.abs(heroWheelAccumulatorRef.current) < 82) {
        if (direction > 0 || current > 0) event.preventDefault();
        return;
      }

      if (direction > 0 && current < slides.length - 1) {
        event.preventDefault();
        activeSlideRef.current = current + 1;
        setActiveSlide(current + 1);
        heroExitStepsRef.current = 0;
        heroWheelAccumulatorRef.current = 0;
        heroWheelLockRef.current = true;
        window.setTimeout(() => { heroWheelLockRef.current = false; }, 620);
        return;
      }

      if (direction < 0 && current > 0) {
        event.preventDefault();
        activeSlideRef.current = current - 1;
        setActiveSlide(current - 1);
        heroExitStepsRef.current = 0;
        heroWheelAccumulatorRef.current = 0;
        heroWheelLockRef.current = true;
        window.setTimeout(() => { heroWheelLockRef.current = false; }, 620);
        return;
      }

      if (direction > 0 && current === slides.length - 1) {
        heroExitStepsRef.current += 1;
        heroWheelAccumulatorRef.current = 0;
        if (heroExitStepsRef.current < 3) {
          event.preventDefault();
          return;
        }
        heroGateReleasedRef.current = true;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [slides.length]);

  async function refreshContactCaptcha() {
    try { const response = await fetch("/api/captcha", { cache: "no-store" }); if (response.ok) { setContactCaptcha(await response.json()); setContactCaptchaAnswer(""); } } catch { /* keep the current challenge visible */ }
  }

  async function sendContact(event: FormEvent) {
    event.preventDefault();
    if (!contactCaptcha.token || !contactCaptchaAnswer.trim()) { setContactMessage(read("ordersCaptchaHint", "لطفاً پاسخ کپچا را وارد کنید.")); return; }
    setContactBusy(true);
    setContactMessage("");
    try {
      const response = await fetch("/api/site/contact", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, website: "", captchaToken: contactCaptcha.token, captchaAnswer: contactCaptchaAnswer })
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "ارسال پیام انجام نشد.");
      setContact({ name: "", email: "", phone: "", subject: "", message: "" });
      setContactMessage(read("MessageSent", "پیام شما با موفقیت ارسال شد."));
      await refreshContactCaptcha();
    } catch (error) {
      setContactMessage(error instanceof Error ? error.message : read("MessageError", "ارسال پیام انجام نشد."));
      await refreshContactCaptcha();
    } finally {
      setContactBusy(false);
    }
  }

  const gallerySection = payload?.sections.find(section => section.contentType === "GallerySection");
  const galleryImages: string[] = (gallerySection?.fields?.Images?.Paths || []).map((path: string) => media(path));
  const jumpToSequence = (sectionId: "products" | "gallery", index: number) => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const target = window.scrollY + section.getBoundingClientRect().top + Math.max(0, index) * window.innerHeight;
    window.scrollTo({ top: target, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const selectGalleryImage = (index: number) => {
    if (index === galleryActiveIndex) return;
    setGalleryTransitionDirection(index > galleryActiveIndex ? "next" : "prev");
    jumpToSequence("gallery", index);
  };
  const navigateGallery = (step: -1 | 1) => {
    if (!galleryImages.length) return;
    const next = (galleryActiveIndex + step + galleryImages.length) % galleryImages.length;
    setGalleryTransitionDirection(step > 0 ? "next" : "prev");
    jumpToSequence("gallery", next);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") setLightboxIndex(index => index === null ? null : (index + 1) % galleryImages.length);
      if (event.key === "ArrowLeft") setLightboxIndex(index => index === null ? null : (index - 1 + galleryImages.length) % galleryImages.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKeyDown); };
  }, [lightboxIndex]);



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
          const mediaType = field(x.MediaType).trim().toLowerCase();
          const isVideo = mediaType === "video" || /\.(mp4|webm|ogg|mov|m4v)(?:[?#]|$)/i.test(image);
          const animationDuration = Math.max(200, Math.min(10000, Number(field(x.AnimationDuration)) || 800));
          const slideStyle = {
            ...(!isVideo && image ? { backgroundImage: 'linear-gradient(90deg, var(--hero-overlay-start), var(--hero-overlay-end)), url("' + image + '")' } : {}),
            "--hero-animation-duration": animationDuration + "ms"
          } as CSSProperties;
          return <div key={item.id} className={"hero-slide " + (index === activeSlide ? "visible " : "") + "effect-" + (field(x.Animation) || field(x.TransitionEffect) || "none")}
            style={slideStyle}>
            {isVideo && image && <video className="hero-video" autoPlay muted loop playsInline preload="metadata" poster={media(x.Poster)} aria-hidden="true" tabIndex={-1}><source src={image}/></video>}
          </div>;
        })}
        <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
        {slide && <div className={"hero-content pos-" + (field(sf.TextPosition) || "right") + " texture-variant-" + heroTextureVariant} key={slide.id}>
          <span className={"eyebrow light hero-enter " + heroEntryDirections[0]}>{field(sf.Eyebrow)}</span>
          <h1 className={"hero-enter " + heroEntryDirections[1]}>{field(sf.Title)}<br/><span className={"hero-enter " + heroEntryDirections[2]}>{field(sf.Subtitle)}</span></h1>
          <p className={"hero-enter " + heroEntryDirections[3]}>{field(sf.Description)}</p>
          <div className="hero-buttons">
            <a className={"btn btn-primary hero-enter " + heroEntryDirections[4]} href={field(sf.PrimaryButtonUrl) || "/products/"}>{field(sf.PrimaryButtonLabel) || read("HeroCta")} <span>←</span></a>
            {field(sf.SecondaryButtonLabel) ? <a className={"play-link hero-enter " + heroEntryDirections[5]} href={field(sf.SecondaryButtonUrl) || "#about"}><span className="play-icon">▶</span>{field(sf.SecondaryButtonLabel)}</a> : <button className={"play-link hero-enter " + heroEntryDirections[5]} onClick={() => go("about")}><span className="play-icon">▶</span>{read("More")}</button>}
          </div>
        </div>}
        <div className="hero-bottom"><div className="slide-count"><b>0{activeSlide + 1}</b><span/>0{items.length}</div>
          <div className="slide-dots">{items.map((item, index) => <button key={item.id} aria-label={"slide " + (index + 1)} className={index === activeSlide ? "selected" : ""} onClick={() => setActiveSlide(index)}/>)}</div>
        </div>
      </section>;
    }
    if (section.contentType === "ServicesSection") {
      return <section id="services" className="section services-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2></div></div>
        <div className="services-grid">{items.map(item => <article className="service-card" key={item.id}>
          <div className="service-icon">{(() => { const raw = field(item.fields?.Icon).trim(); const iconName = raw.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(""); const Icon = (LucideIcons as unknown as Record<string, any>)[iconName] || LucideIcons.Sparkles; return <Icon size={26} strokeWidth={1.8} aria-hidden="true"/>; })()}</div><h3>{field(item.fields?.Title)}</h3><p>{field(item.fields?.Description)}</p>
        </article>)}</div>
      </div></section>;
    }
    if (section.contentType === "ApproachSection") {
      const background = media(f.BackgroundImage);
      return <section id="approach" className="parallax-band" key={section.id}>
        <div className="parallax-bg" style={background ? { backgroundImage: 'url("' + background + '")' } : undefined}/>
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
      const summaryHtml = field(f.SummaryHtml) || field(f.Body);
      const dynamicFeatures = items.flatMap(block => block.items || []);
      return <section id="about" className="section about-section" key={section.id}><div className="container about-grid">
        <div className="about-visual"><div className="about-photo" style={media(f.Image) ? { backgroundImage: 'url("' + media(f.Image) + '")' } : undefined}/><div className="experience-card"><strong data-counter={field(f.ExperienceYears)}>{Number(field(f.ExperienceYears)) ? "0" : field(f.ExperienceYears)}</strong><span>{field(f.ExperienceLabel)}</span></div><div className="visual-outline"/></div>
        <div className="about-copy"><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><div className="accent-line"/><div className="rich-copy" dangerouslySetInnerHTML={{ __html: summaryHtml }} />
          {dynamicFeatures.length > 0 && <div className="feature-list">{dynamicFeatures.map(feature => {
            const ff = feature.fields || {};
            const raw = field(ff.Icon).trim();
            const iconName = raw.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split("-").map(part => part.charAt(0).toUpperCase() + part.slice(1)).join("");
            const Icon = (LucideIcons as unknown as Record<string, any>)[iconName] || LucideIcons.Sparkles;
            return <div className="about-feature-card" key={feature.id}><span className="about-feature-icon"><Icon size={20}/></span><b>{field(ff.Title) || feature.displayText}</b><small>{field(ff.Description)}</small>{field(ff.Value) && <strong>{field(ff.Value)} {field(ff.Unit)}</strong>}</div>;
          })}</div>}
          <a className="text-link" href="/about/">{read("More")} <span>←</span></a></div>
      </div></section>;
    }
    if (section.contentType === "NewsSection" || section.contentType === "EventsSection") {
      const isNews = section.contentType === "NewsSection";
      const href = isNews ? "/news/detail/?slug=" : "/events/detail/?slug=";
      return <section id={id} className={"section editorial-section " + (isNews ? "news-section" : "events-section")} key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div>
          <a className="text-link" href={isNews ? "/news/" : "/events/"}>{read("More")} <span>←</span></a></div>
        <div className="editorial-grid">{items.slice(0, Math.max(1, Number(field(f.DisplayCount)) || 3)).map(item => <article className="editorial-card" key={item.id}>
          {item.featuredImageUrl && <img src={item.featuredImageUrl} alt={item.title || item.displayText || ""} loading="lazy"/>}
          <div className="editorial-card-body">{(item.publishDate || item.startDateTime) && <time dateTime={item.publishDate || item.startDateTime}>{formatPersianDate(item.publishDate || item.startDateTime)}</time>}<h3>{item.title || item.displayText}</h3><p>{item.summary || ""}</p>
            <a className="text-link" href={href + encodeURIComponent(item.slug || item.id)}>{read("More")} <span>←</span></a></div>
        </article>)}</div>
        {items.length === 0 && <p className="empty-state">{read("EditorialEmpty", "موردی برای نمایش وجود ندارد.")}</p>}
      </div></section>;
    }
    if (section.contentType === "StatisticsSection") {
      return <section id="statistics" className="section statistics-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div></div>
        <div className="kpi-grid">{items.map(item => {
          const sf=item.fields||{}, raw=field(sf.Icon).trim(), rawValue=field(sf.Value).trim();
          const iconName=raw.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase().split("-").map(part=>part.charAt(0).toUpperCase()+part.slice(1)).join("");
          const Icon=(LucideIcons as unknown as Record<string,any>)[iconName]||LucideIcons.BarChart3;
          const normalizedValue=rawValue.replace(/[۰-۹]/g,d=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
          const numericMatch=normalizedValue.match(/[-+]?\d[\d,]*(?:\.\d+)?/);
          const numericValue=numericMatch ? Number(numericMatch[0].replace(/,/g,"")) : Number.NaN;
          const hasNumericValue=rawValue.length>0 && Number.isFinite(numericValue);
          const suffix=hasNumericValue && numericMatch ? normalizedValue.replace(numericMatch[0],"").trim() : "";
          return <article className="kpi-card" key={item.id}><span className="kpi-icon"><Icon size={25}/></span><strong><span className="kpi-number" data-counter={hasNumericValue ? numericValue : undefined} data-counter-suffix={suffix}>{hasNumericValue ? "0" : rawValue}</span><small>{field(sf.Unit)}</small></strong><h3>{item.displayText}</h3><p>{field(sf.Description)}</p></article>;
        })}</div>
      </div></section>;
    }
    if (section.contentType === "BranchesSection") {
      return <section id="branches" className="section branches-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div></div>
        <div className="branches-grid">{items.map(item => {const bf=item.fields||{}, legal=field(bf.EntityType).toLowerCase()==="legal";return <article className="branch-card" key={item.id}>
          <span className="branch-kind">{legal?(rtl?"حقوقی":"Organization"):(rtl?"حقیقی":"Individual")}</span><h3>{legal?(field(bf.OrganizationName)||item.displayText):[field(bf.FirstName),field(bf.LastName)].filter(Boolean).join(" ")}</h3>
          <div className="branch-contact">{field(bf.Landline)&&<a href={"tel:"+field(bf.Landline)}>☎ {field(bf.Landline)}</a>}{field(bf.Mobile)&&<a href={"tel:"+field(bf.Mobile)}>◉ {field(bf.Mobile)}</a>}</div>
          {field(bf.Address)&&<p className="branch-address">⌖ {field(bf.Address)}</p>}
        </article>;})}</div>
      </div></section>;
    }
    if (section.contentType === "FAQSection") {
      return <section id="faq" className="section faq-section" key={section.id}><div className="container">
        <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div></div>
        <div className="faq-list">{items.map(item => <details className="faq-item" key={item.id}><summary>{field(item.fields?.Question) || item.displayText}</summary><div className="rich-copy" dangerouslySetInnerHTML={{ __html: field(item.fields?.Answer) }}/></details>)}</div>
      </div></section>;
    }
    if (section.contentType === "ProductShowcaseSection") {
      const activeProduct = items[productActiveIndex] || items[0];
      const orbitCount = Math.min(items.length, 7);
      const orbitIndices = Array.from({ length: orbitCount }, (_, offset) =>
        (productActiveIndex + offset - Math.floor(orbitCount / 2) + items.length) % items.length
      );
      return <section id="products" className="section products-section" key={section.id}
        data-scroll-sequence="products" data-sequence-count={Math.max(1, items.length)}
        style={{ "--sequence-count": Math.max(1, items.length) } as CSSProperties}>
        <div className="container products-circle-container">
          <div className="section-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div><a className="text-link" href="/products/">{read("More")} <span>←</span></a></div>
          {activeProduct ? <div className="products-circle-screen" dir={direction}>
            <div className="products-orbit" aria-label={rtl ? "نمایش مرحله‌ای محصولات" : "Scroll through products"}>
              {orbitIndices.map(index => {
                const product = items[index];
                const angle = ((index - productActiveIndex + items.length) % items.length) * (360 / Math.max(orbitCount, 1));
                return <button type="button" key={product.id} className={"products-orbit-item " + (index === productActiveIndex ? "active" : "")}
                  style={{ "--orbit-angle": angle + "deg" } as CSSProperties}
                  onClick={() => jumpToSequence("products", index)} aria-pressed={index === productActiveIndex}
                  aria-label={(rtl ? "رفتن به محصول " : "Go to product ") + (product.displayText || index + 1)}>
                  {media(product.fields?.PrimaryImage) ? <img src={media(product.fields?.PrimaryImage)} alt="" loading="lazy"/> : <span>◈</span>}
                </button>;
              })}
              <span className="products-orbit-track" aria-hidden="true"/>
              <article className="products-circle-feature" key={activeProduct.id}>
                <a className="products-circle-image" href={"/products/detail/?id=" + encodeURIComponent(activeProduct.id)} aria-label={activeProduct.displayText || ""}>
                  {media(activeProduct.fields?.PrimaryImage) ? <img src={media(activeProduct.fields?.PrimaryImage)} alt={activeProduct.displayText || ""}/> : <span>◈</span>}
                </a>
                <div className="products-circle-copy">
                  <span className="eyebrow">{field(activeProduct.fields?.Badge) || String(productActiveIndex + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0")}</span>
                  <h3>{activeProduct.displayText || field(activeProduct.fields?.Title)}</h3>
                  <p>{field(activeProduct.fields?.Summary) || field(activeProduct.fields?.Description)}</p>
                  {Array.isArray(activeProduct.specifications) && activeProduct.specifications.length > 0 && <div className="product-feature-chips">{activeProduct.specifications.slice(0, 3).map((feature: any) => <span key={feature.id}>{feature.label}: {feature.value} {feature.unit}</span>)}</div>}
                  <div className="products-circle-actions">
                    <a className="btn btn-primary" href={"/products/detail/?id=" + encodeURIComponent(activeProduct.id)}>{read("ProductDetailsLabel", rtl ? "مشاهده محصول" : "View product")} <span>↗</span></a>
                    <div className="catalog-cart-actions" aria-label="Product order quantity">
                      {(orderCart[activeProduct.id] || 0) > 0 ? <>
                        <button type="button" aria-label="Decrease quantity" onClick={() => updateOrderCart(activeProduct.id, (orderCart[activeProduct.id] || 0) - 1)}>−</button>
                        <output aria-live="polite">{orderCart[activeProduct.id]}</output>
                        <button type="button" aria-label="Increase quantity" onClick={() => updateOrderCart(activeProduct.id, (orderCart[activeProduct.id] || 0) + 1)}>+</button>
                        <button type="button" className="cart-remove" aria-label="Remove from cart" onClick={() => updateOrderCart(activeProduct.id, 0)}>×</button>
                      </> : <button type="button" className="cart-add" onClick={() => updateOrderCart(activeProduct.id, 1)}>{read("catalogOrderButton", "افزودن به سفارش")}</button>}
                    </div>
                  </div>
                </div>
              </article>
            </div>
            {items.length > 1 && <div className="products-circle-navigation">
              <button type="button" onClick={() => jumpToSequence("products", Math.max(0, productActiveIndex - 1))} aria-label={rtl ? "محصول قبلی" : "Previous product"}>‹</button>
              <span>{String(productActiveIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} <small>{rtl ? "با اسکرول جابه‌جا شوید" : "Scroll to explore"}</small></span>
              <button type="button" onClick={() => jumpToSequence("products", Math.min(items.length - 1, productActiveIndex + 1))} aria-label={rtl ? "محصول بعدی" : "Next product"}>›</button>
            </div>}
          </div> : <p className="empty-state">{read("ProductsEmpty")}</p>}
        </div>
      </section>;
    }
    if (section.contentType === "GallerySection") {
      const images: string[] = (f.Images?.Paths || []).map((path: string) => media(path));
      const activeImage = images[galleryActiveIndex] || images[0];
      return <section id="gallery" className="section gallery-section" key={section.id}
        data-scroll-sequence="gallery" data-sequence-count={Math.max(1, images.length)}
        style={{ "--sequence-count": Math.max(1, images.length) } as CSSProperties}>
        <div className="container gallery-container">
          <div className="section-heading"><div><span className="eyebrow">{read("Gallery")}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div></div>
          {images.length > 0 && <div className="gallery-mask-layout" dir={direction}>
            <button type="button" className="gallery-mask-frame" onClick={() => setLightboxIndex(galleryActiveIndex)} aria-label={rtl ? "نمایش تمام‌صفحه تصویر منتخب" : "Open selected image fullscreen"}>
              <img key={galleryActiveIndex} className={"gallery-mask-image " + galleryTransitionDirection} src={activeImage} alt={field(f.Title) + " " + (galleryActiveIndex + 1)} />
              <span className="gallery-counter">{String(galleryActiveIndex + 1).padStart(2,"0")} / {String(images.length).padStart(2,"0")}</span>
            </button>
            <nav className="gallery-side-navigation" aria-label={rtl ? "ناوبری گالری" : "Gallery navigation"}>
              <button type="button" className="gallery-nav-button" onClick={() => navigateGallery(-1)} aria-label={rtl ? "تصویر قبلی" : "Previous image"}>↑</button>
              <div className="gallery-thumbnails" role="list" aria-label={rtl ? "تصاویر گالری" : "Gallery thumbnails"}>
                {images.map((src: string, index: number) => <button type="button" role="listitem" key={src + index} className={"gallery-thumbnail " + (index === galleryActiveIndex ? "active" : "")} onClick={() => selectGalleryImage(index)} aria-pressed={index === galleryActiveIndex} aria-label={(rtl ? "انتخاب تصویر " : "Select image ") + (index + 1)}>
                  <img src={src} alt="" loading="lazy"/><span>{String(index + 1).padStart(2,"0")}</span>
                </button>)}
              </div>
              <button type="button" className="gallery-nav-button" onClick={() => navigateGallery(1)} aria-label={rtl ? "تصویر بعدی" : "Next image"}>↓</button>
            </nav>
          </div>}
        </div>
      </section>;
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
          <div className="captcha-row contact-captcha"><div><b>{contactCaptcha.question || read("ordersCaptchaHint", "برای ارسال پیام، پاسخ کپچا را وارد کنید.")}</b><small>{read("ordersCaptchaHint", "پاسخ پرسش امنیتی را وارد کنید.")}</small></div>
            <input inputMode="numeric" aria-label={read("ordersCaptchaAnswerPlaceholder", "پاسخ کپچا")} placeholder={read("ordersCaptchaAnswerPlaceholder", "پاسخ")} value={contactCaptchaAnswer} onChange={e => setContactCaptchaAnswer(e.target.value)}/>
            <button type="button" className="btn-quiet" onClick={refreshContactCaptcha}>{read("ordersCaptchaRefresh", "کپچای تازه")}</button>
          </div>
          <button className="btn btn-primary" type="submit" disabled={contactBusy || !contactCaptcha.token}>{contactBusy ? "..." : read("Send")} <span>←</span></button>
          {contactMessage && <small className="form-hint">{contactMessage}</small>}
        </form>
      </div></section>;
    }
    return <section id={id} className="section" key={section.id}><div className="container"><h2>{field(f.Title) || section.displayText}</h2><p>{field(f.Description) || field(f.Body)}</p></div></section>;
  }

  const topControls = <>
    <ThemeSelector />
    {payload && <CultureSelector cultureTag={culture} supportedCultures={supportedCultures} label={uiResources.authLanguageLabel || "زبان"} />}
  </>;

  return (
    <SiteChrome
      content={null}
      homePayload={payload}
      activeSection={activeSection}
      homeOverlay
      topControls={topControls}
      direction={direction}
      uiLabels={uiResources}
      className={(rtl ? "rtl" : "ltr") + (!payload ? " home-loading" : "") + (scrolled ? " is-scrolled" : "")}
    >
      <main className="home-content" aria-busy={!payload}>
        {payload ? payload.sections.map((section, index) => {
          const next = payload.sections[index + 1];
          const nextId = next ? (sectionId[next.contentType || ""] || next.contentType?.toLowerCase() || "") : "";
          const nextLabel = next?.displayText || nextId;
          return <div className="home-section-shell" key={section.id} data-section-index={index} style={index === 0 ? { zIndex: 2 } : undefined}>
            {renderSection(section)}
            {index === 0 && nextId && <button type="button" className="home-next-section" aria-label={"Next section: " + nextLabel} title={nextLabel} onClick={() => go(nextId)}><span aria-hidden="true" className="chevrons-down"><i/><i/></span></button>}
          </div>;
        }) : (
          <div className="home-skeleton-content" aria-label="Loading homepage content">
            <section className="home-skeleton-hero"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title"/><span className="skeleton skeleton-title skeleton-medium"/><span className="skeleton skeleton-line skeleton-medium"/><span className="skeleton skeleton-line skeleton-short"/><div className="home-skeleton-actions"><span className="skeleton"/><span className="skeleton"/></div></div></section>
            <section className="section"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title home-skeleton-heading"/><div className="services-grid">{Array.from({length:3},(_,i)=><article className="service-card" key={i}><span className="skeleton skeleton-media"/><span className="skeleton skeleton-line skeleton-medium"/><span className="skeleton skeleton-line"/></article>)}</div></div></section>
            <section className="section"><div className="container"><span className="skeleton skeleton-line skeleton-short"/><span className="skeleton skeleton-title home-skeleton-heading"/><div className="product-grid">{Array.from({length:3},(_,i)=><article className="product-card skeleton-card" key={i}><span className="skeleton skeleton-media"/><span className="skeleton skeleton-line skeleton-title"/><span className="skeleton skeleton-line"/></article>)}</div></div></section>
          </div>
        )}
      </main>
      <aside className="section-rail" aria-label="Homepage sections">{(payload?.sections || []).map(section => { const id = sectionId[section.contentType || ""] || ""; return id ? <button type="button" key={section.id} aria-label={id} title={section.displayText || id} className={activeSection === id ? "active" : ""} onClick={() => go(id)}/> : null; })}</aside>
      <button type="button" className={"back-top " + (scrolled ? "shown" : "")} aria-label={read("BackToTopLabel")} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>↑</button>
      {lightboxIndex !== null && galleryImages.length > 0 && <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={read("Gallery", "Gallery")} onClick={() => setLightboxIndex(null)}>
        <button type="button" className="gallery-lightbox-close" onClick={() => setLightboxIndex(null)} aria-label={read("Close", "Close")}>×</button>
        <button type="button" className="gallery-lightbox-prev" onClick={event => { event.stopPropagation(); setLightboxIndex(index => index === null ? null : (index - 1 + galleryImages.length) % galleryImages.length); }} aria-label="Previous image">‹</button>
        <img src={galleryImages[lightboxIndex]} alt={field(gallerySection?.fields?.Title) + " " + (lightboxIndex + 1)} decoding="async" onClick={event => event.stopPropagation()}/>
        <button type="button" className="gallery-lightbox-next" onClick={event => { event.stopPropagation(); setLightboxIndex(index => index === null ? null : (index + 1) % galleryImages.length); }} aria-label="Next image">›</button>
      </div>}
    </SiteChrome>
  );
}
