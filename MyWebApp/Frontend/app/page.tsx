"use client";
import { FormEvent, useEffect, useRef, useState, type CSSProperties } from "react";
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
  const gallerySnapIndexRef = useRef(0);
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
    // ScrollTrigger inserts pin spacers into document flow. Resolve the live
    // document coordinate instead of summing shell heights (which omits them).
    const shell = target.closest<HTMLElement>(".home-section-shell");
    const destination = shell || target;
    const top = Math.max(0, window.scrollY + destination.getBoundingClientRect().top);
    window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!payload) return;
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add("gsap-home-scroll");
    const root = document.querySelector<HTMLElement>(".home-content");
    if (!root) { document.documentElement.classList.remove("gsap-home-scroll"); return; }
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add({ reduceMotion: "(prefers-reduced-motion: reduce)", motionOK: "(prefers-reduced-motion: no-preference)" }, match => {
        const shells = gsap.utils.toArray<HTMLElement>(".home-section-shell", root);
        shells.forEach(shell => {
          const section = shell.querySelector<HTMLElement>(":scope > section");
          if (!section) return;
          const id = section.id || "";
          ScrollTrigger.create({ trigger: shell, start: "top center", end: "bottom center",
            onEnter: () => id && setActiveSection(id), onEnterBack: () => id && setActiveSection(id) });
        });
        if (match.conditions?.reduceMotion) {
          root.querySelectorAll<HTMLElement>(".product-cinema-scene,.gallery-cinema-scene").forEach(scene => {
            gsap.set(scene,{clearProps:"all"});
            const index=Number(scene.dataset.sceneIndex)||0;
            const isProduct=scene.classList.contains("product-cinema-scene");
            ScrollTrigger.create({trigger:scene,start:"top center",end:"bottom center",onEnter:()=>isProduct?setProductActiveIndex(index):setGalleryActiveIndex(index),onEnterBack:()=>isProduct?setProductActiveIndex(index):setGalleryActiveIndex(index)});
          });
          const numberFormat=new Intl.NumberFormat(culture||undefined,{maximumFractionDigits:2});
          root.querySelectorAll<HTMLElement>("[data-counter]").forEach(el=>{
            const target=Number(el.dataset.counter);
            if(Number.isFinite(target))el.textContent=numberFormat.format(target)+(el.dataset.counterSuffix||"");
          });
          return;
        }
        const heroShell = root.querySelector<HTMLElement>(".home-section-shell[data-section-index='0']");
        const hero = heroShell?.querySelector<HTMLElement>("[data-gsap-hero]");
        const heroSlides = hero ? gsap.utils.toArray<HTMLElement>(".hero-slide",hero) : [];
        if (hero && heroShell && heroSlides.length > 1) {
          gsap.set(heroSlides,{autoAlpha:0,scale:1.08}); gsap.set(heroSlides[0],{autoAlpha:1,scale:1});
          const tl=gsap.timeline({scrollTrigger:{
            id:"home-hero-scroll",trigger:heroShell,start:"top top",
            end:()=>"+="+((heroSlides.length-1)*window.innerHeight),pin:hero,pinSpacing:true,scrub:.85,
            anticipatePin:1,invalidateOnRefresh:true,
            snap:{snapTo:1/(heroSlides.length-1),duration:{min:.18,max:.55},delay:.04,ease:"power2.inOut",directional:true},
            onUpdate:self=>{const n=Math.max(0,Math.min(heroSlides.length-1,Math.round(self.progress*(heroSlides.length-1))));setActiveSlide(v=>v===n?v:n);}
          }});
          for(let i=1;i<heroSlides.length;i++){
            tl.to(heroSlides[i-1],{autoAlpha:0,scale:.96,duration:.9,ease:"none"},i-1);
            tl.fromTo(heroSlides[i],{autoAlpha:0,scale:1.08},{autoAlpha:1,scale:1,duration:1,ease:"none"},i-1+.06);
          }
        }
        gallerySnapIndexRef.current = 0;
        gsap.utils.toArray<HTMLElement>("[data-gsap-sequence][data-sequence-count]",root).forEach(section=>{
          const count=Math.max(1,Number(section.dataset.sequenceCount)||1),kind=section.dataset.gsapSequence;
          const stage=section.querySelector<HTMLElement>(kind==="products"?".products-cinema-stage":".gallery-cinema-stage");
          const scenes=gsap.utils.toArray<HTMLElement>(kind==="products"?".product-cinema-scene":".gallery-cinema-scene",section);
          if(!stage||!scenes.length)return;
          const isGallery=kind==="gallery";
          const step=1/Math.max(1,count-1);
          if(isGallery){
            scenes.forEach((scene,index)=>{
              gsap.set(scene,{autoAlpha:1,scale:1,yPercent:0});
              const image=scene.querySelector<HTMLElement>(".gallery-cinema-image");
              if(image)gsap.set(image,{clipPath:index===0?"inset(0 0 0 0)":direction==="rtl"?"inset(0 0 0 100%)":"inset(0 100% 0 0)",scale:index===0?1:1.14});
            });
          }else{
            gsap.set(scenes,{autoAlpha:0,scale:1.035,yPercent:1});gsap.set(scenes[0],{autoAlpha:1,scale:1,yPercent:0});
          }
          const tl=gsap.timeline({scrollTrigger:{
            id:"sequence-"+kind,trigger:section,start:"top top",end:()=>"+="+(Math.max(1,count-1)*window.innerHeight),
            pin:count>1?stage:false,pinSpacing:true,scrub:.9,anticipatePin:1,invalidateOnRefresh:true,
            snap:count>1?{snapTo:isGallery?(value:number)=>{const projected=Math.round(value/step);const bounded=gsap.utils.clamp(gallerySnapIndexRef.current-1,gallerySnapIndexRef.current+1,projected);return gsap.utils.clamp(0,1,bounded*step);}:step,duration:{min:.22,max:.48},delay:.06,ease:"power2.inOut",directional:true,inertia:false}:undefined,
            onUpdate:self=>{let n=Math.max(0,Math.min(count-1,Math.round(self.progress*(count-1))));
              if(isGallery)n=gsap.utils.clamp(gallerySnapIndexRef.current-1,gallerySnapIndexRef.current+1,n);
              if(kind==="products")setProductActiveIndex(v=>v===n?v:n);
              if(isGallery)setGalleryActiveIndex(v=>v===n?v:n);
            },
            onSnapComplete:self=>{if(isGallery){gallerySnapIndexRef.current=Math.max(0,Math.min(count-1,Math.round(self.progress*(count-1))));setGalleryActiveIndex(gallerySnapIndexRef.current);}}
          }});
          for(let i=1;i<scenes.length;i++){
            if(isGallery){
              const previousImage=scenes[i-1].querySelector<HTMLElement>(".gallery-cinema-image");
              const nextImage=scenes[i].querySelector<HTMLElement>(".gallery-cinema-image");
              if(previousImage)tl.to(previousImage,{clipPath:direction==="rtl"?"inset(0 0 0 100%)":"inset(0 100% 0 0)",scale:1.08,duration:1,ease:"none"},i-1);
              if(nextImage)tl.to(nextImage,{clipPath:"inset(0 0 0 0)",scale:1,duration:1,ease:"none"},i-1);
            }else{
              tl.to(scenes[i-1],{autoAlpha:0,scale:.94,yPercent:-1,duration:.86,ease:"none"},i-1);
              tl.fromTo(scenes[i],{autoAlpha:0,scale:1.09,yPercent:2},{autoAlpha:1,scale:1,yPercent:0,duration:1,ease:"none"},i-1+.04);
            }
          }
          if(kind==="products"){
            const arc=section.querySelector<SVGPathElement>(".product-gauge-progress");
            if(arc){if(count>1)tl.fromTo(arc,{strokeDashoffset:290},{strokeDashoffset:0,duration:count-1,ease:"none"},0);else gsap.set(arc,{strokeDashoffset:0});}
          }
        });
        const reveal=".about-visual,.about-copy,.feature-list > div,.service-card,.editorial-card,.testimonial-card,.kpi-card,.branch-card,.faq-item,.contact-grid > *,.contact-form,.cta-inner > *";
        shells.forEach(shell=>{
          const section=shell.querySelector<HTMLElement>(":scope > section");
          if(!section||section.classList.contains("hero")||section.classList.contains("products-cinema-section")||section.classList.contains("gallery-cinema-section"))return;
          const targets=gsap.utils.toArray<HTMLElement>(reveal,shell);
          if(targets.length)gsap.fromTo(targets,{autoAlpha:0,y:34,filter:"blur(7px)"},{autoAlpha:1,y:0,filter:"blur(0px)",duration:.9,stagger:.075,ease:"power3.out",scrollTrigger:{trigger:shell,start:"top 76%",once:true}});
        });
        const numberFormat=new Intl.NumberFormat(culture||undefined,{maximumFractionDigits:2});
        gsap.utils.toArray<HTMLElement>("[data-counter]",root).forEach(el=>{
          const target=Number(el.dataset.counter);if(!Number.isFinite(target))return;
          const counter={value:0},suffix=el.dataset.counterSuffix||"";
          gsap.to(counter,{value:target,duration:1.35,ease:"power2.out",onUpdate:()=>{el.textContent=numberFormat.format(counter.value)+suffix;},scrollTrigger:{trigger:el,start:"top 88%",once:true}});
        });
        const refreshOnImageLoad=()=>ScrollTrigger.refresh();
        const pendingImages=Array.from(root.querySelectorAll<HTMLImageElement>("img")).filter(image=>!image.complete);
        pendingImages.forEach(image=>image.addEventListener("load",refreshOnImageLoad,{once:true}));
        requestAnimationFrame(()=>ScrollTrigger.refresh());
        return ()=>pendingImages.forEach(image=>image.removeEventListener("load",refreshOnImageLoad));
      });
      return ()=>media.revert();
    },root);
    return ()=>{context.revert();document.documentElement.classList.remove("gsap-home-scroll");ScrollTrigger.getAll().forEach(t=>{if(["home-hero-scroll","sequence-products","sequence-gallery"].includes(String(t.vars.id||"")))t.kill();});};
  },[payload,culture,direction]);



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
  const galleryRawPaths = galleryMediaField?.Paths ?? galleryMediaField?.paths ??
    galleryMediaField?.MediaPaths ?? galleryMediaField?.mediaPaths ??
    galleryMediaField?.Url ?? galleryMediaField?.url ??
    galleryMediaField?.Path ?? galleryMediaField?.path ??
    galleryMediaField?.Value ?? galleryMediaField?.value ?? [];
  const galleryImages: string[] = (Array.isArray(galleryRawPaths) ? galleryRawPaths : [galleryRawPaths])
    .map((entry: unknown) => media(entry))
    .filter((src: string) => Boolean(src));
  const jumpToSequence = (sectionId: "products" | "gallery", index: number) => {
    const section=document.getElementById(sectionId);if(!section)return;
    const trigger=ScrollTrigger.getById("sequence-"+sectionId);
    const top=(trigger?.start??(window.scrollY+section.getBoundingClientRect().top))+Math.max(0,index)*window.innerHeight;
    window.scrollTo({top,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  };
  const jumpToHeroSlide=(index:number)=>{
    const shell=document.querySelector<HTMLElement>(".home-section-shell[data-section-index='0']");
    const trigger=ScrollTrigger.getById("home-hero-scroll");if(!shell)return;
    const top=(trigger?.start??(window.scrollY+shell.getBoundingClientRect().top))+Math.max(0,index)*window.innerHeight;
    window.scrollTo({top,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  };
  const selectGalleryImage = (index: number) => {
    if (index === galleryActiveIndex) return;
    gallerySnapIndexRef.current = index;
    jumpToSequence("gallery", index);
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
          <div className="slide-dots">{items.map((item, index) => <button key={item.id} aria-label={"slide " + (index + 1)} className={index === activeSlide ? "selected" : ""} onClick={() => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? setActiveSlide(index) : jumpToHeroSlide(index)}/>)}</div>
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
      const count=items.length;
      const activeProduct=items[productActiveIndex]||items[0];
      const activeFields=activeProduct?.fields||{};
      const activeGroup=field(activeFields.ProductGroup)||field(activeFields.GroupName)||field(activeFields.CategoryName)||field(activeFields.Category)||field(activeFields.Group)||read("Products",rtl?"محصولات":"Products");
      return <section id="products" className="section products-cinema-section" key={section.id} data-gsap-sequence="products" data-sequence-count={Math.max(1,count)} style={{"--sequence-count":Math.max(1,count)} as CSSProperties}>
        <div className="products-cinema-stage">
          <header className="products-cinema-heading"><div><span className="eyebrow">{field(f.Eyebrow)}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div><a className="text-link" href="/products/">{read("More")} <span>←</span></a></header>
          {count>0&&<div className="product-cinema-gauge" aria-label={(rtl?"گروه محصول: ":"Product group: ")+activeGroup}>
            <svg viewBox="0 0 240 142" aria-hidden="true"><path className="product-gauge-track" d="M 24 118 A 96 96 0 0 1 216 118" pathLength="290"/><path className="product-gauge-progress" d="M 24 118 A 96 96 0 0 1 216 118" pathLength="290"/><path className="product-gauge-tick" d="M 34 82 L 43 86 M 56 39 L 64 48 M 120 17 L 120 29 M 184 39 L 176 48 M 206 82 L 197 86"/></svg>
            <div className="product-gauge-label"><small>{rtl?"گروه محصول":"COLLECTION"}</small><strong>{activeGroup}</strong></div>
          </div>}
          {count>0?<div className="products-cinema-scenes">{items.map((product,index)=>{
            const pf=product.fields||{},image=media(pf.PrimaryImage||pf.Image||pf.FeaturedImage);
            const title=product.displayText||field(pf.Title);
            return <article className={"product-cinema-scene "+(index===productActiveIndex?"is-current":"")} key={product.id} data-scene-index={index} aria-hidden={index!==productActiveIndex}>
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
          {count>1&&<nav className="products-cinema-nav" aria-label={rtl?"انتخاب محصول":"Product sequence"}>{items.map((product,index)=><button type="button" key={product.id} className={index===productActiveIndex?"active":""} onClick={()=>jumpToSequence("products",index)} aria-label={(rtl?"رفتن به محصول ":"Go to product ")+(index+1)} aria-current={index===productActiveIndex?"step":undefined}><span>{String(index+1).padStart(2,"0")}</span></button>)}</nav>}
        </div>
      </section>;
    }
    if (section.contentType === "GallerySection") {
      const images:string[]=(f.Images?.Paths||[]).map((path:string)=>media(path)),count=images.length;
      return <section id="gallery" className="section gallery-cinema-section" key={section.id} data-gsap-sequence="gallery" data-sequence-count={Math.max(1,count)} style={{"--sequence-count":Math.max(1,count)} as CSSProperties}>
        <div className="gallery-cinema-stage" dir={direction}>
          <div className="gallery-cinema-heading"><span className="eyebrow light">{read("Gallery")}</span><h2>{field(f.Title)}</h2><p>{field(f.Description)}</p></div>
          {count>0&&<div className="gallery-cinema-scenes">{images.map((src,index)=><article className={"gallery-cinema-scene "+(index===galleryActiveIndex?"is-current":"")} key={src+index} data-scene-index={index} aria-hidden={index!==galleryActiveIndex}>
            <button type="button" className="gallery-cinema-open" onClick={()=>setLightboxIndex(index)} aria-label={rtl?"نمایش تصویر تمام‌صفحه":"Open fullscreen image"}><img className="gallery-cinema-image" src={src} alt={field(f.Title)+" "+(index+1)} loading={index<2?"eager":"lazy"} decoding="async" onLoad={event=>event.currentTarget.parentElement?.removeAttribute("data-image-error")} onError={event=>{event.currentTarget.parentElement?.setAttribute("data-image-error","true");console.warn("Gallery media failed to load:",src);}}/></button>
            <div className="gallery-cinema-vignette"/>
          </article>)}</div>}
          {count>0&&<div className="gallery-cinema-counter" aria-live="polite"><b>{String(galleryActiveIndex+1).padStart(2,"0")}</b><span>/ {String(count).padStart(2,"0")}</span></div>}
          {count>1&&<nav className="gallery-cinema-rail" aria-label={rtl?"ناوبری گالری":"Gallery navigation"}><button type="button" className="gallery-cinema-arrow" onClick={()=>selectGalleryImage(Math.max(0,galleryActiveIndex-1))} aria-label={rtl?"تصویر قبلی":"Previous image"}>↑</button>
            <div className="gallery-cinema-thumbnails">{images.map((src,index)=><button type="button" key={src+index} className={index===galleryActiveIndex?"active":""} onClick={()=>selectGalleryImage(index)} aria-pressed={index===galleryActiveIndex} aria-label={(rtl?"انتخاب تصویر ":"Select image ")+(index+1)}><img src={src} alt="" loading="lazy"/><span>{String(index+1).padStart(2,"0")}</span></button>)}</div>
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
          return <div className="home-section-shell" key={section.id} data-section-index={index} style={index === 0 ? { zIndex: 2, minHeight: "100svh" } : undefined}>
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
