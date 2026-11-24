"use client";

import { useEffect, type ReactNode } from "react";

const THEMES = ["teal", "blue", "orange", "red", "burgundy", "indigo"];

export default function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("mywebapp.site-theme");
      document.documentElement.dataset.theme = saved && THEMES.includes(saved) ? saved : "teal";
    } catch {
      // The default theme remains active when browser storage is unavailable.
    }
  }, []);

  return <>{children}</>;
}
