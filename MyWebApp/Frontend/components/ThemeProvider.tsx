"use client";

import { useLayoutEffect, type ReactNode } from "react";

const THEMES = ["teal", "blue", "orange", "red", "burgundy", "indigo", "industrial-navy", "cobalt-yellow", "olive-titanium", "graphite-copper", "mineral-sand", "dark"];

export default function ThemeProvider({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    let selected = root.dataset.theme && THEMES.includes(root.dataset.theme) ? root.dataset.theme : "teal";
    try {
      const saved = window.localStorage.getItem("mywebapp.site-theme");
      if (saved && THEMES.includes(saved)) selected = saved;
    } catch {
      // Preserve the current valid theme when browser storage is unavailable.
    }
    root.dataset.theme = selected;
  }, []);

  return <>{children}</>;
}
