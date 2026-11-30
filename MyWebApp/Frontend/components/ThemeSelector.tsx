"use client";

import { useEffect, useState } from "react";

const themes = [
  ["teal", "سبز فیروزه‌ای"],
  ["blue", "آبی نفتی"],
  ["orange", "نارنجی مدرن"],
  ["red", "قرمز مدرن"],
  ["burgundy", "عنابی و زرشکی"],
  ["indigo", "بنفش نیلی"],
  ["industrial-navy", "سرمه‌ای صنعتی و نارنجی ایمنی"],
  ["cobalt-yellow", "آبی کاربنی و زرد صنعتی"],
  ["olive-titanium", "سبز زیتونی و تیتانیومی"],
  ["graphite-copper", "گرافیتی و مسی مات"],
  ["mineral-sand", "آبی معدنی و شنی"],
  ["dark", "دارک"]
] as const;

export default function ThemeSelector() {
  const [theme, setTheme] = useState("teal");

  useEffect(() => {
    let current = document.documentElement.dataset.theme || "teal";
    try {
      const saved = window.localStorage.getItem("mywebapp.site-theme");
      if (saved && themes.some(([key]) => key === saved)) current = saved;
    } catch {
      // Keep the default palette when browser storage is unavailable.
    }
    const resolved = themes.some(([key]) => key === current) ? current : "teal";
    document.documentElement.dataset.theme = resolved;
    setTheme(resolved);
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
