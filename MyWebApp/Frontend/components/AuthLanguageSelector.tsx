"use client";

import type { ChangeEvent } from "react";

type AuthLanguageSelectorProps = {
  culture: "fa" | "en" | "ar";
  label: string;
};

const languages = [
  { code: "fa", culture: "fa-IR", name: "فارسی" },
  { code: "en", culture: "en-US", name: "English" },
  { code: "ar", culture: "ar-SA", name: "العربية" }
] as const;

export default function AuthLanguageSelector({ culture, label }: AuthLanguageSelectorProps) {
  function changeCulture(event: ChangeEvent<HTMLSelectElement>) {
    const selected = languages.find(language => language.code === event.target.value);
    if (!selected) return;

    // Use OrchardCore's ContentCulturePicker endpoint so its own culture
    // cookie/provider remains the single source of truth for the next request.
    const contentItemUrl = window.location.pathname + window.location.search;
    const redirectUrl = `/RedirectToLocalizedContent?targetculture=${encodeURIComponent(selected.culture)}&contentItemUrl=${encodeURIComponent(contentItemUrl)}`;
    window.location.assign(redirectUrl);
  }

  return (
    <div className="auth-language">
      <label htmlFor="auth-language">{label}</label>
      <select id="auth-language" value={culture} onChange={changeCulture}>
        {languages.map(language => (
          <option key={language.code} value={language.code}>{language.name}</option>
        ))}
      </select>
    </div>
  );
}
