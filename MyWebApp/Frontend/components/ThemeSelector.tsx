"use client";

import { useEffect, useState } from "react";

const themes = [
  ["teal", "سبز فیروزه‌ای"],
  ["blue", "آبی نفتی"],
  ["orange", "نارنجی مدرن"],
  ["red", "قرمز مدرن"],
  ["burgundy", "عنابی و زرشکی"],
  ["indigo", "بنفش نیلی"],
  ["dark", "دارک"]
] as const;

export default function ThemeSelector() {
  const [theme, setTheme] = useState("teal");

  useEffect(() => {
    const current = document.documentElement.dataset.theme || "teal";
    setTheme(themes.some(([key]) => key === current) ? current : "teal");
  }, []);

  function changeTheme(next: string) {
    if (!themes.some(([key]) => key === next)) return;
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("mywebapp.site-theme", next);
    } catch {
      // Keep the selected palette active for the current page session.
    }
  }

  return (
    <label className="theme-selector">
      <span>تم</span>
      <select aria-label="انتخاب تم رنگی" value={theme} onChange={event => changeTheme(event.target.value)}>
        {themes.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
  );
}
