"use client";

import { useEffect, type ReactNode } from "react";

const THEMES = ["teal", "blue", "orange", "red", "burgundy", "indigo", "dark"];

export default function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.theme = "teal";
    try {
      const saved = window.localStorage.getItem("mywebapp.site-theme");
      if (saved && THEMES.includes(saved)) document.documentElement.dataset.theme = saved;
    } catch {
      // The default theme remains active when browser storage is unavailable.
    }
  }, []);

  return <>{children}</>;
}
