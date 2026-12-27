"use client";
import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CultureSelector from "../components/CultureSelector";
import SiteChrome from "../components/SiteChrome";
import HomepageEditorialSection from "../components/homepage/HomepageEditorialSection";
import HomepageFaqSection from "../components/homepage/HomepageFaqSection";
import HomepageTestimonialsSection from "../components/homepage/HomepageTestimonialsSection";
import HomepageStatisticsSection from "../components/homepage/HomepageStatisticsSection";
import HomepageBranchesSection from "../components/homepage/HomepageBranchesSection";
import HomepageApproachSection from "../components/homepage/HomepageApproachSection";
import HomepageCallToActionSection from "../components/homepage/HomepageCallToActionSection";
import HomepageLoadingSkeleton from "../components/homepage/HomepageLoadingSkeleton";
import HomepageHeroSection from "../components/homepage/HomepageHeroSection";
import HomepageServicesSection from "../components/homepage/HomepageServicesSection";
import HomepageAboutSection from "../components/homepage/HomepageAboutSection";
import HomepageContactSection from "../components/homepage/HomepageContactSection";
import HomepageProductsSection from "../components/homepage/HomepageProductsSection";
import HomepageGallerySection from "../components/homepage/HomepageGallerySection";
import ThemeSelector from "../components/ThemeSelector";
import { readOrderCart, writeOrderCart, type OrderCart } from "../lib/order-cart";
import type { CmsItem, HomePayload } from "../lib/homepage-types";
import { field, media, sectionBackgroundStyle, sectionId } from "../lib/homepage-content";
import { useHomepageScrollExperience } from "../hooks/useHomepageScrollExperience";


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
  const [orderCart, setOrderCart] = useState<OrderCart>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [galleryActiveIndex, setGalleryActiveIndex] = useState(0);
  const [productActiveIndex, setProductActiveIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [heroPinned, setHeroPinned] = useState(false);
  const [heroEntryDirections, setHeroEntryDirections] = useState(["from-left", "from-right", "from-top", "from-bottom", "from-left", "from-right"]);
  const [heroTextureVariant, setHeroTextureVariant] = useState(0);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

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
  const cancelPendingSnapTweens = () => {
    ScrollTrigger.getAll().forEach(item => {
      // ScrollTrigger's getTween(true) is not guaranteed to return a GSAP
      // Tween in every state/version. Treat it as an unknown runtime value.
      const controller = item as unknown as {
        getTween?: (snap?: boolean) => unknown;
      };
      const snapTween = controller.getTween?.(true);
      if (
        snapTween &&
        typeof snapTween === "object" &&
        "kill" in snapTween &&
        typeof (snapTween as { kill?: unknown }).kill === "function"
      ) {
        (snapTween as { kill: () => void }).kill();
      }
    });
  };

  const scrollToPosition = (top: number) => {
    window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    ScrollTrigger.update();
  };

  const navigateToTimelineLabel = (
    timelineId: string,
    label: string,
    sectionId: string,
    index: number
  ) => {
    // Reflect an explicit navigation choice immediately; ScrollTrigger then
    // continues the cinematic scroll/scrub toward the matching timeline label.
    if (timelineId === "cinema-hero") setActiveSlide(index);
    if (timelineId === "cinema-products") setProductActiveIndex(index);
    if (timelineId === "cinema-gallery") setGalleryActiveIndex(index);

    const trigger = ScrollTrigger.getById(timelineId);

    if (trigger) {
      const timeline = trigger.animation as gsap.core.Timeline;
      const labelTime = timeline.labels?.[label];
      const duration = timeline.duration();
      if (typeof labelTime === "number" && duration > 0) {
        // Use ScrollTrigger's label mapping so the destination follows its
        // refreshed pin range (including the Product/Gallery initial hold).
        // Cancel every pending snap first: a different pinned scene may still
        // own a delayed snap tween while the user selects a section or scene.
        cancelPendingSnapTweens();
        const controller = trigger as unknown as {
          labelToScroll?: (targetLabel: string) => number;
        };
        const progress = Math.max(0, Math.min(1, labelTime / duration));
        const mapped = controller.labelToScroll?.(label);
        const destination = typeof mapped === "number" && Number.isFinite(mapped)
          ? mapped
          : trigger.start + progress * (trigger.end - trigger.start);

        window.scrollTo({ top: Math.max(0, destination), behavior: "auto" });
        trigger.update();
        ScrollTrigger.update();
        return;
      }
    }

    // Single-scene and reduced-motion sequences have no pinned timeline.
    // Navigate to the containing shell rather than the inner section element.
    cancelPendingSnapTweens();
    const target = document.getElementById(sectionId);
    const shell = target?.closest<HTMLElement>(".home-section-shell");
    const destination = shell || target;
    if (destination) {
      scrollToPosition(window.scrollY + destination.getBoundingClientRect().top);
      setActiveSection(sectionId);
    }

  };

  const go = (id: string) => {
    const timelineId =
      id === "home" ? "cinema-hero" :
      id === "products" ? "cinema-products" :
      id === "gallery" ? "cinema-gallery" : "";

    if (timelineId) {
      navigateToTimelineLabel(timelineId, "item-0", id, 0);
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;

    const shell = target.closest<HTMLElement>(".home-section-shell");
    const destination = shell || target;
    // A direct section click must not be animated into a pinned scene's
    // pending snap. Use an exact shell-top jump; wheel/trackpad snap is untouched.
    cancelPendingSnapTweens();
    scrollToPosition(window.scrollY + destination.getBoundingClientRect().top);
    setActiveSection(id);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 50);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useHomepageScrollExperience({
    payload, culture, direction, prefersReducedMotion,
    setActiveSection, setActiveSlide, setProductActiveIndex,
    setGalleryActiveIndex, setHeroPinned
  });

  const jumpToSequence = (sectionId: "products" | "gallery", index: number) => {
    const timelineId = sectionId === "products" ? "cinema-products" : "cinema-gallery";
    navigateToTimelineLabel(timelineId, "item-" + index, sectionId, index);
  };

  const jumpToHeroSlide = (index: number) => {
    navigateToTimelineLabel("cinema-hero", "item-" + index, "home", index);
  };

  const selectGalleryImage = (index: number) => {
    jumpToSequence("gallery", index);
  };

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
  const galleryMediaField = gallerySection?.fields?.Images;
  const galleryRawPaths = Array.isArray(galleryMediaField) || typeof galleryMediaField === "string"
    ? galleryMediaField
    : galleryMediaField?.Paths ?? galleryMediaField?.paths ??
      galleryMediaField?.MediaPaths ?? galleryMediaField?.mediaPaths ??
      galleryMediaField?.Url ?? galleryMediaField?.url ??
      galleryMediaField?.Path ?? galleryMediaField?.path ??
      galleryMediaField?.Value ?? galleryMediaField?.value ?? [];
  const galleryImages: string[] = (Array.isArray(galleryRawPaths) ? galleryRawPaths : [galleryRawPaths])
    .map((entry: unknown) => media(entry))
    .filter((src: string) => Boolean(src));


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
    const items = section.contentType === "ProductShowcaseSection" && payload?.products?.length ? payload.products : section.items || [];
    const id = sectionId[section.contentType || ""] || section.contentType?.toLowerCase() || "section";
    if (section.contentType === "HeroSection") {
      return <HomepageHeroSection section={section} items={items} activeSlide={activeSlide} heroTextureVariant={heroTextureVariant} heroEntryDirections={heroEntryDirections} jumpToHeroSlide={jumpToHeroSlide} go={go} read={read}/>;
    }
    if (section.contentType === "ServicesSection") {
      return <HomepageServicesSection section={section} items={items}/>;
    }
    if (section.contentType === "ApproachSection") {
      return <HomepageApproachSection section={section}/>;
    }
    if (section.contentType === "CallToActionSection") {
      return <HomepageCallToActionSection section={section}/>;
    }
    if (section.contentType === "AboutSection") {
      return <HomepageAboutSection section={section} items={items} read={read}/>;
    }
    if (section.contentType === "NewsSection" || section.contentType === "EventsSection") {
      return <HomepageEditorialSection section={section} items={items} read={read}/>;
    }
    if (section.contentType === "StatisticsSection") {
      return <HomepageStatisticsSection section={section} items={items}/>;
    }
    if (section.contentType === "BranchesSection") {
      return <HomepageBranchesSection section={section} items={items} rtl={rtl}/>;
    }
    if (section.contentType === "FAQSection") {
      return <HomepageFaqSection section={section} items={items}/>;
    }
    if (section.contentType === "ProductShowcaseSection") {
      return <HomepageProductsSection section={section} items={items} productActiveIndex={productActiveIndex} prefersReducedMotion={prefersReducedMotion} rtl={rtl} orderCart={orderCart} updateOrderCart={updateOrderCart} jumpToSequence={jumpToSequence} read={read}/>;
    }
    if (section.contentType === "GallerySection") {
      return <HomepageGallerySection section={section} images={galleryImages} direction={direction} rtl={rtl} galleryActiveIndex={galleryActiveIndex} prefersReducedMotion={prefersReducedMotion} setLightboxIndex={setLightboxIndex} selectGalleryImage={selectGalleryImage} read={read}/>;
    }
    if (section.contentType === "TestimonialsSection") {
      return <HomepageTestimonialsSection section={section} items={items} read={read}/>;
    }
    if (section.contentType === "ContactSection") {
      return <HomepageContactSection section={section} contact={contact} setContact={setContact} contactBusy={contactBusy} contactCaptcha={contactCaptcha} contactCaptchaAnswer={contactCaptchaAnswer} setContactCaptchaAnswer={setContactCaptchaAnswer} contactMessage={contactMessage} onSubmit={sendContact} onRefreshCaptcha={refreshContactCaptcha} read={read}/>;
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
      heroPinned={heroPinned}
      onHomeNavigate={go}
      homeOverlay
      topControls={topControls}
      direction={direction}
      uiLabels={uiResources}
      className={(rtl ? "rtl" : "ltr") + (!payload ? " home-loading" : "") + (scrolled ? " is-scrolled" : "")}
    >
      <main className="home-content" aria-busy={!payload}>
        {payload ? payload.sections.map((section, index) => {
          const backgroundStyle = sectionBackgroundStyle(section.fields);
          const hasCustomBackground = Boolean(backgroundStyle.backgroundImage);
          const sectionKey = sectionId[section.contentType || ""] || "";
          return <div
            className="home-section-shell"
            key={section.id}
            data-section-index={index}
            data-section-id={sectionKey}
            data-has-section-background={hasCustomBackground ? "true" : undefined}
            style={{
              ...(index === 0 ? { zIndex: 2, minHeight: "100svh", height: "100svh" } : {}),
              ...backgroundStyle
            } as CSSProperties}
          >
            {renderSection(section)}
          </div>;
        }) : (
          <HomepageLoadingSkeleton/>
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
