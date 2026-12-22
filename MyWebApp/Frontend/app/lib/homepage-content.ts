import type { CSSProperties } from "react";

import type { CmsItem } from "./homepage-types";

export const field = (value: any): string => typeof value === "string" ? value : typeof value?.Html === "string" ? value.Html : typeof value?.Text === "string" ? value.Text : typeof value?.text === "string" ? value.text : typeof value?.Value === "string" ? value.Value : "";
export const media = (value: any): string => {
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

export const sectionBackgroundStyle = (fields: Record<string, any> | undefined): CSSProperties => {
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
export const sectionId: Record<string, string> = {
  HeroSection: "home", AboutSection: "about", ProductShowcaseSection: "products",
  GallerySection: "gallery", TestimonialsSection: "testimonials", ContactSection: "contact",
  ServicesSection: "services", ApproachSection: "approach", CallToActionSection: "call-to-action",
  NewsSection: "news", EventsSection: "events", FAQSection: "faq", StatisticsSection: "statistics", BranchesSection: "branches"
};
