import { useEffect, type Dispatch, type SetStateAction } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomePayload } from "../lib/homepage-types";

type Params = {
  payload: HomePayload | null;
  culture: string;
  direction: "rtl" | "ltr";
  prefersReducedMotion: boolean;
  setActiveSection: Dispatch<SetStateAction<string>>;
  setActiveSlide: Dispatch<SetStateAction<number>>;
  setProductActiveIndex: Dispatch<SetStateAction<number>>;
  setGalleryActiveIndex: Dispatch<SetStateAction<number>>;
  setHeroPinned: Dispatch<SetStateAction<boolean>>;
};

/**
 * Owns the homepage's pinned cinematic sequences, section observer triggers,
 * reveal/parallax/counter effects, and geometry refresh lifecycle.
 * Visual section geometry remains owned by the section components and CSS.
 */
export function useHomepageScrollExperience({
  payload, culture, direction, prefersReducedMotion,
  setActiveSection, setActiveSlide, setProductActiveIndex,
  setGalleryActiveIndex, setHeroPinned
}: Params) {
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

        // Use ScrollTrigger's scroller setter so CSS smooth-scroll styles cannot
        // turn an explicit scene choice into a long native scroll animation.
        ScrollTrigger.getScrollFunc(window)(Math.max(0, destination));
        // Let the browser commit the scroll position before asking ScrollTrigger
        // to sample it; a synchronous update can still observe the previous frame
        // and snap the selected scene back to its old index.
        requestAnimationFrame(() => {
          trigger.update();
          ScrollTrigger.update();
        });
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
  }, [payload, culture, direction, prefersReducedMotion, setActiveSection, setActiveSlide, setProductActiveIndex, setGalleryActiveIndex, setHeroPinned]);
  return { go, jumpToSequence, jumpToHeroSlide, selectGalleryImage };

}
