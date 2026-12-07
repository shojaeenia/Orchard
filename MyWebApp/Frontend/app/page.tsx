"use client";
import { FormEvent, useEffect, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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

const sectionBackgroundStyle = (fields: Record<string, any> | undefined): CSSProperties => {
  const background = fields?.SectionBackground || {};
  const texture = media(background.TextureImage);
  const gradients = field(background.GradientLayers)
    .split(/\r?\n/)
    .map((line: string) => line.trim())
    .filter((line: string) => {
      if (!/^(linear|radial|conic)-gradient\([\s\S]*\)$/i.test(line)) return false;
      if (/[;{}]|url\s*\(|expression\s*\(|javascript:/i.test(line)) return false;
      const allowedVariables = new Set([
        "--primary", "--primary-dark", "--accent", "--hero-highlight", "--hero-bg",
        "--surface", "--surface-alt", "--home-surface", "--home-surface-alt", "--footer-bg"
      ]);
      const variablePattern = /var\s*\(([^)]*)\)/gi;
      let variableMatch: RegExpExecArray | null;
      while ((variableMatch = variablePattern.exec(line)) !== null) {
        if (!allowedVariables.has(variableMatch[1].trim())) return false;
      }
      let depth = 0;
      for (const char of line) {
        if (char === "(") depth++;
        if (char === ")") depth--;
        if (depth < 0) return false;
      }
      return depth === 0;
    });
  const safeTexture = texture
    && ((texture.startsWith("/") && !texture.startsWith("//")) || texture.startsWith("https://"))
    && !/["'()\\\n\r]/.test(texture) ? texture : "";
  const layers = [...gradients, ...(safeTexture ? [`url(${JSON.stringify(safeTexture)})`] : [])];
  if (!layers.length) return {};
  return {
    backgroundImage: layers.join(", "),
    backgroundRepeat: [...gradients.map(() => "no-repeat"), ...(safeTexture ? ["repeat"] : [])].join(", "),
    backgroundSize: [...gradients.map(() => "cover"), ...(safeTexture ? ["auto"] : [])].join(", "),
    backgroundPosition: "center"
  };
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

    if (timelineId === "cinema-hero") setActiveSlide(index);
    if (timelineId === "cinema-products") setProductActiveIndex(index);
    if (timelineId === "cinema-gallery") setGalleryActiveIndex(index);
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

  useEffect(() => {
    if (!payload) return;

    const root = document.querySelector<HTMLElement>(".home-content");
    if (!root) return;

    // Reset stale pin state when the coordinator is rebuilt (culture/content/motion preference).
    setHeroPinned(false);
    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const reducedMotion = prefersReducedMotion;
      const isRtl = document.documentElement.dir === "rtl";
      const fullMask = "inset(0% 0% 0% 0%)";

      const getTransitionMask = (
        index: number,
        kind: "hero" | "products" | "gallery"
      ) => {
        if (kind === "hero") {
          // A predictable edge wipe avoids the collapsed center-polygon seam.
          return {
            from: isRtl ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)",
            to: fullMask
          };
        }

        if (kind === "products") {
          // Product scenes bloom from alternating side origins.
          const origin = (index % 2 === 0) === isRtl ? "100% 50%" : "0% 50%";
          return {
            from: "circle(0% at " + origin + ")",
            to: "circle(150% at " + origin + ")"
          };
        }

        // Gallery images enter diagonally from the upper corner.
        return {
          from: isRtl ? "circle(0% at 100% 0%)" : "circle(0% at 0% 0%)",
          to: isRtl ? "circle(155% at 100% 0%)" : "circle(155% at 0% 0%)"
        };
      };

      const updateActiveScene = (
        kind: "hero" | "products" | "gallery",
        index: number
      ) => {
        const sectionId = kind === "hero" ? "home" : kind;
        setActiveSection(current => current === sectionId ? current : sectionId);

        if (kind === "hero") {
          setActiveSlide(current => current === index ? current : index);
        } else if (kind === "products") {
          setProductActiveIndex(current => current === index ? current : index);
        } else {
          setGalleryActiveIndex(current => current === index ? current : index);
        }
      };

      const createPinnedTimeline = (
        kind: "hero" | "products" | "gallery",
        section: HTMLElement,
        scenes: HTMLElement[]
      ) => {
        if (scenes.length === 0) return;

        scenes.forEach((scene, index) => {
          const mask = getTransitionMask(index, kind);

          gsap.set(scene, {
            clipPath: index === 0 ? fullMask : mask.from,
            // Resting order puts earlier scenes above future scenes. The
            // timeline raises each incoming scene and reverses that change.
            zIndex: -index,
            visibility: "visible"
          });
        });

        if (scenes.length === 1 || reducedMotion) {
          updateActiveScene(kind, 0);
          return;
        }

        const timelineId = "cinema-" + kind;
        // Products and Gallery reserve one complete viewport for their first
        // scene before the first transition can begin. Hero keeps its current pacing.
        const initialHold = kind === "hero" ? 0 : 1;
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            id: timelineId,
            trigger: section,
            pin: section,
            pinSpacing: true,
            start: "top top",
            end: () => "+=" + (initialHold + scenes.length - 1) * window.innerHeight,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: "labels",
              duration: { min: 0.18, max: 0.46 },
              delay: 0.06,
              ease: "power1.inOut"
            },
            onEnter: () => {
              setActiveSection(kind === "hero" ? "home" : kind);
              if (kind === "hero") setHeroPinned(true);
            },
            onEnterBack: () => {
              setActiveSection(kind === "hero" ? "home" : kind);
              if (kind === "hero") setHeroPinned(true);
            },
            onLeave: () => {
              if (kind !== "hero") return;
              setHeroPinned(false);
              const nextSection = section.closest<HTMLElement>(".home-section-shell")
                ?.nextElementSibling?.querySelector<HTMLElement>("section[id]");
              if (nextSection?.id) setActiveSection(nextSection.id);
            },
            onLeaveBack: () => {
              if (kind === "hero") {
                setHeroPinned(false);
                setActiveSection("home");
              }
            }
          }
        });

        timeline.addLabel("item-0", 0);
        if (initialHold > 0) {
          timeline.to({ progress: 0 }, { progress: 1, duration: initialHold, ease: "none" }, 0);
        }

        scenes.slice(1).forEach((scene, offset) => {
          const index = offset + 1;
          const position = initialHold + index - 1;

          timeline.set(scene, {
            zIndex: scenes.length + index
          }, position);
          timeline.to(scene, {
            clipPath: fullMask,
            duration: 1,
            ease: "none"
          }, position);
          timeline.addLabel("item-" + index, position + 1);
        });

        timeline.eventCallback("onUpdate", () => {
          const lastIndex = scenes.length - 1;
          const sequenceProgress = Math.max(
            0,
            Math.min(1, (timeline.time() - initialHold) / Math.max(1, lastIndex))
          );
          const activeIndex = Math.round(sequenceProgress * lastIndex);

          updateActiveScene(kind, activeIndex);
        });
      };

      const hero = root.querySelector<HTMLElement>("[data-gsap-hero]");
      if (hero) {
        createPinnedTimeline(
          "hero",
          hero,
          gsap.utils.toArray<HTMLElement>(".hero-slide", hero)
        );
      }

      const products = root.querySelector<HTMLElement>('[data-gsap-sequence="products"]');
      if (products) {
        createPinnedTimeline(
          "products",
          products,
          gsap.utils.toArray<HTMLElement>(".product-cinema-scene", products)
        );
      }

      const gallery = root.querySelector<HTMLElement>('[data-gsap-sequence="gallery"]');
      if (gallery) {
        createPinnedTimeline(
          "gallery",
          gallery,
          gsap.utils.toArray<HTMLElement>(".gallery-cinema-scene", gallery)
        );
      }

      // The shell is the single source of truth for the vertical section rail.
      // This remains aligned even when section content grows or a pinned sequence
      // inserts its own ScrollTrigger spacer.
      gsap.utils.toArray<HTMLElement>(".home-section-shell", root).forEach(shell => {
        const section = shell.querySelector<HTMLElement>("section[id]");
        const id = section?.id;
        if (!id) return;

        ScrollTrigger.create({
          trigger: shell,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id)
        });
      });

      if (!reducedMotion) {
        const revealSelector = [
          ".about-visual",
          ".about-copy",
          ".feature-list > div",
          ".service-card",
          ".editorial-card",
          ".testimonial-card",
          ".kpi-card",
          ".branch-card",
          ".faq-item",
          ".contact-grid > *",
          ".contact-form",
          ".cta-inner > *"
        ].join(", ");

        gsap.utils.toArray<HTMLElement>(revealSelector, root).forEach((element, index) => {
          gsap.fromTo(element,
            { autoAlpha: 0, y: 28 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.78,
              delay: (index % 5) * 0.055,
              ease: "power2.out",
              scrollTrigger: {
                trigger: element,
                start: "top 88%",
                once: true
              }
            }
          );
        });

        gsap.utils.toArray<HTMLElement>(".parallax-band .parallax-bg", root).forEach(background => {
          gsap.to(background, {
            yPercent: 16,
            ease: "none",
            scrollTrigger: {
              trigger: background.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-counter]", root).forEach(counter => {
          const rawValue = counter.dataset.counter || "";
          const normalizedValue = rawValue
            .replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
            .replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
          const match = normalizedValue.match(/[-+]?\d[\d,]*(?:\.\d+)?/);

          if (!match) return;

          const targetValue = Number(match[0].replace(/,/g, ""));
          if (!Number.isFinite(targetValue)) return;

          const suffix = normalizedValue.replace(match[0], "").trim();
          const counterState = { value: 0 };

          gsap.to(counterState, {
            value: targetValue,
            duration: 1.35,
            ease: "power2.out",
            scrollTrigger: {
              trigger: counter,
              start: "top 88%",
              once: true
            },
            onUpdate: () => {
              const formattedValue = Math.round(counterState.value).toLocaleString(culture || undefined);
              counter.textContent = formattedValue + (suffix ? " " + suffix : "");
            }
          });
        });
      }

      const refreshScrollGeometry = () => ScrollTrigger.refresh();
      const pendingImages = Array.from(root.querySelectorAll<HTMLImageElement>("img"))
        .filter(image => !image.complete);

      pendingImages.forEach(image => {
        image.addEventListener("load", refreshScrollGeometry, { once: true });
        image.addEventListener("error", refreshScrollGeometry, { once: true });
      });

      window.addEventListener("load", refreshScrollGeometry, { once: true });
      document.fonts?.ready.then(refreshScrollGeometry).catch(() => undefined);
      requestAnimationFrame(refreshScrollGeometry);

      return () => {
        pendingImages.forEach(image => {
          image.removeEventListener("load", refreshScrollGeometry);
          image.removeEventListener("error", refreshScrollGeometry);
        });

        window.removeEventListener("load", refreshScrollGeometry);
      };
    }, root);

    return () => context.revert();
  }, [payload, culture, direction, prefersReducedMotion]);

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
      const slide = items[activeSlide] || items[0];
      const sf = slide?.fields || {};
      return <section id="home" className="hero" data-gsap-hero="" key={section.id}>
        {items.map((item, index) => {
          const x = item.fields || {};
          const image = media(x.Media);
          const mediaType = field(x.MediaType).trim().toLowerCase();
          const isVideo = mediaType === "video" || /\.(mp4|webm|ogg|mov|m4v)(?:[?#]|$)/i.test(image);
          const slideStyle = {
            ...(!isVideo && image ? { backgroundImage: 'url("' + image + '")' } : {})
          } as CSSProperties;
          return <div key={item.id} className={"hero-slide" + (index === activeSlide ? " visible" : "")}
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
          <div className="slide-dots">{items.map((item, index) => <button key={item.id} aria-label={"slide " + (index + 1)} className={index === activeSlide ? "selected" : ""} onClick={() => jumpToHeroSlide(index)}/>)}</div>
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
      const sectionBackground = sectionBackgroundStyle(f);
      const parallaxStyle = sectionBackground.backgroundImage
        ? sectionBackground
        : background ? { backgroundImage: 'url("' + background + '")' } : undefined;
      return <section id="approach" className="parallax-band" key={section.id}>
        <div className="parallax-bg" style={parallaxStyle}/>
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
      const count=items.length;
      const activeProduct=items[productActiveIndex]||items[0];
      const activeFields=activeProduct?.fields||{};
      const activeGroup=field(activeFields.ProductGroup)||field(activeFields.GroupName)||field(activeFields.CategoryName)||field(activeFields.Category)||field(activeFields.Group)||read("Products",rtl?"محصولات":"Products");
      return <section id="products" className="section products-cinema-section" key={section.id} data-gsap-sequence="products" data-sequence-count={Math.max(1,count)} style={{"--sequence-count":Math.max(1,count)} as CSSProperties}>
        <div className="products-cinema-stage">
          <header className="products-cinema-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div><a className="text-link" href="/products/">{read("More")} <span>←</span></a></header>

          {count>0?<div className="products-cinema-scenes">{items.map((product,index)=>{
            const pf=product.fields||{},image=media(pf.PrimaryImage||pf.Image||pf.FeaturedImage);
            const title=product.displayText||field(pf.Title);
            const inactive = !prefersReducedMotion && index !== productActiveIndex;
            return <article className={"product-cinema-scene "+(index===productActiveIndex?"is-current":"")} key={product.id} data-scene-index={index} aria-hidden={inactive} inert={inactive}>
              <div className="product-cinema-backdrop">{image?<img src={image} alt="" loading={index<2?"eager":"lazy"}/>:<div className="product-cinema-placeholder"/>}</div><div className="product-cinema-shade"/>
              <div className="product-cinema-topline"><span>{String(index+1).padStart(2,"0")} <i/> {String(count).padStart(2,"0")}</span><span>{rtl?"مجموعه محصولات":"PRODUCT COLLECTION"}</span></div>
              <div className="product-cinema-copy"><span className="eyebrow light">{field(pf.Badge)||(rtl?"محصول منتخب":"FEATURED PRODUCT")}</span><h3>{title}</h3><p>{field(pf.Summary)||field(pf.Description)}</p>
                {Array.isArray(product.specifications)&&product.specifications.length>0&&<div className="product-cinema-specs">{product.specifications.slice(0,3).map((feature:any)=><span key={feature.id}><b>{feature.label}</b>{feature.value} {feature.unit}</span>)}</div>}
                <div className="product-cinema-actions"><a className="btn btn-primary" href={"/products/detail/?id="+encodeURIComponent(product.id)}>{read("ProductDetailsLabel",rtl?"مشاهده محصول":"View product")} <span>↗</span></a>
                  <div className="catalog-cart-actions" aria-label="Product order quantity">{(orderCart[product.id]||0)>0?<><button type="button" aria-label="Decrease quantity" onClick={()=>updateOrderCart(product.id,(orderCart[product.id]||0)-1)}>−</button><output aria-live="polite">{orderCart[product.id]}</output><button type="button" aria-label="Increase quantity" onClick={()=>updateOrderCart(product.id,(orderCart[product.id]||0)+1)}>+</button><button type="button" className="cart-remove" aria-label="Remove from cart" onClick={()=>updateOrderCart(product.id,0)}>×</button></>:<button type="button" className="cart-add" onClick={()=>updateOrderCart(product.id,1)}>{read("catalogOrderButton","افزودن به سفارش")}</button>}</div>
                </div>
              </div><div className="product-cinema-index"><b>{String(index+1).padStart(2,"0")}</b><span>/ {String(count).padStart(2,"0")}</span></div>
            </article>;
          })}</div>:<p className="empty-state">{read("ProductsEmpty")}</p>}
          {count>1&&<nav className="products-cinema-nav" aria-label={rtl?"ناوبری عمودی محصولات":"Vertical product gauge"}>
            <svg className="products-cinema-gauge-svg" viewBox="0 0 150 320" aria-hidden="true">
              <path className="products-gauge-track" d="M 112 18 C 24 74 24 246 112 302" pathLength="100"/>
              <path className="products-gauge-progress" d="M 112 18 C 24 74 24 246 112 302" pathLength="100" style={{strokeDashoffset:100-(productActiveIndex/(count-1))*100}}/>
            </svg>
            <div className="products-cinema-nav-label"><small>{rtl?"گروه کالا":"COLLECTION"}</small><strong>{activeGroup}</strong><span>{String(productActiveIndex+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span></div>
            <div className="products-cinema-nav-stops">{items.map((product,index)=><button type="button" key={product.id} style={{top:((index/(count-1))*100)+"%",left:(75-59*(1-Math.cos(2*Math.PI*index/(count-1)))/2)+"%"}} className={index===productActiveIndex?"active":""} onClick={()=>jumpToSequence("products",index)} aria-label={(rtl?"رفتن به محصول ":"Go to product ")+(index+1)} aria-current={index===productActiveIndex?"step":undefined}><span>{String(index+1).padStart(2,"0")}</span></button>)}</div>
          </nav>}
        </div>
      </section>;
    }
    if (section.contentType === "GallerySection") {
      const images: string[] = galleryImages, count = images.length;
      return <section id="gallery" className="section gallery-cinema-section" key={section.id} data-gsap-sequence="gallery" data-sequence-count={Math.max(1,count)} style={{"--sequence-count":Math.max(1,count)} as CSSProperties}>
        <div className="gallery-cinema-stage" dir={direction}>
          <div className="gallery-cinema-heading"><span className="eyebrow light">{read("Gallery")}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div>
          {count>0&&<div className="gallery-cinema-scenes">{images.map((src,index)=>{const inactive = !prefersReducedMotion && index !== galleryActiveIndex; return <article className={"gallery-cinema-scene "+(index===galleryActiveIndex?"is-current":"")} key={src+index} data-scene-index={index} aria-hidden={inactive} inert={inactive}>
            <button type="button" className="gallery-cinema-open" onClick={()=>setLightboxIndex(index)} aria-label={rtl?"نمایش تصویر تمام‌صفحه":"Open fullscreen image"}><img className="gallery-cinema-image" src={src} alt={field(f.Title)+" "+(index+1)} loading={index<2?"eager":"lazy"} decoding="async" onLoad={event=>event.currentTarget.parentElement?.removeAttribute("data-image-error")} onError={event=>{event.currentTarget.parentElement?.setAttribute("data-image-error","true");console.warn("Gallery media failed to load:",src);}}/></button>
            <div className="gallery-cinema-vignette"/>
          </article>;})}</div>}
          {count===0&&<p className="gallery-cinema-empty">{read("GalleryEmpty","تصویری برای نمایش در گالری ثبت نشده است.")}</p>}
          {count>0&&<div className="gallery-cinema-counter" aria-live="polite"><b>{String(galleryActiveIndex+1).padStart(2,"0")}</b><span>/ {String(count).padStart(2,"0")}</span></div>}
          {count>1&&<nav className="gallery-cinema-rail" aria-label={rtl?"ناوبری گالری":"Gallery navigation"}><button type="button" className="gallery-cinema-arrow" onClick={()=>selectGalleryImage(Math.max(0,galleryActiveIndex-1))} aria-label={rtl?"تصویر قبلی":"Previous image"}>↑</button>
            <div className="gallery-cinema-thumbnails">{images.map((src,index)=><button type="button" key={src+index} className={index===galleryActiveIndex?"active":""} onClick={() => selectGalleryImage(index)} aria-pressed={index===galleryActiveIndex} aria-label={(rtl?"انتخاب تصویر ":"Select image ")+(index+1)}><img src={src} alt="" loading="lazy"/><span>{String(index+1).padStart(2,"0")}</span></button>)}</div>
            <button type="button" className="gallery-cinema-arrow" onClick={()=>selectGalleryImage(Math.min(count-1,galleryActiveIndex+1))} aria-label={rtl?"تصویر بعدی":"Next image"}>↓</button></nav>}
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
