"use client";

import { useState, type ChangeEvent } from "react";

type AuthLanguageSelectorProps = {
  culture: "fa" | "en" | "ar";
  label: string;
};

const languages = [
  { code: "fa", name: "فارسی" },
  { code: "en", name: "English" },
  { code: "ar", name: "العربية" }
] as const;

export default function AuthLanguageSelector({ culture, label }: AuthLanguageSelectorProps) {
  const [busy, setBusy] = useState(false);

  async function changeCulture(event: ChangeEvent<HTMLSelectElement>) {
    const nextCulture = event.target.value;
    setBusy(true);
    try {
      const response = await fetch(`/api/site/culture?pathCulture=${encodeURIComponent(nextCulture)}`, {
        credentials: "same-origin",
        cache: "no-store"
      });
      if (!response.ok) throw new Error("Culture selection failed.");
      const result = await response.json();
      if (!result?.culture) throw new Error("The server did not resolve the requested culture.");
      window.location.reload();
    } catch {
      setBusy(false);
    }
  }

  return (
    <div className="auth-language">
      <label htmlFor="auth-language">{label}</label>
      <select id="auth-language" value={culture} disabled={busy} onChange={changeCulture}>
        {languages.map(language => (
          <option key={language.code} value={language.code}>{language.name}</option>
        ))}
      </select>
    </div>
  );
}
