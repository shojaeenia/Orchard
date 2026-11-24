"use client";

import { useEffect, useState } from "react";

type CultureOption = {
  culture: string;
  nativeName: string;
  englishName: string;
  regionCode: string | null;
  flagEmoji: string | null;
};

type CultureSelectorProps = {
  cultureTag: string;
  supportedCultures: string[];
  label: string;
  variant?: "header" | "auth";
};

export default function CultureSelector({
  cultureTag,
  supportedCultures,
  label,
  variant = "header"
}: CultureSelectorProps) {
  const [cultureOptions, setCultureOptions] = useState<Record<string, CultureOption>>({});

  useEffect(() => {
    let active = true;
    fetch("/api/site/culture", { credentials: "same-origin", cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(payload => {
        if (!active || !Array.isArray(payload?.supportedCultureOptions)) return;
        const options = Object.fromEntries(
          payload.supportedCultureOptions
            .filter((option: CultureOption) => supportedCultures.includes(option.culture))
            .map((option: CultureOption) => [option.culture, option])
        );
        setCultureOptions(options);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [supportedCultures]);

  function changeCulture(targetCulture: string) {
    if (!supportedCultures.includes(targetCulture) || targetCulture === cultureTag) return;

    const contentItemUrl = window.location.pathname + window.location.search + window.location.hash;
    const query = new URLSearchParams({
      targetculture: targetCulture,
      contentItemUrl
    });

    // OrchardCore owns culture validation, persistence and redirect behavior.
    window.location.assign(`/RedirectToLocalizedContent?${query.toString()}`);
  }

  const selector = (
    <select
      id={variant === "auth" ? "auth-language" : undefined}
      className={variant === "header" ? "language" : undefined}
      aria-label={label}
      value={cultureTag}
      disabled={supportedCultures.length === 0}
      onChange={event => changeCulture(event.target.value)}
    >
      {supportedCultures.map(culture => {
        const option = cultureOptions[culture];
        return (
          <option key={culture} value={culture} title={option?.nativeName || culture}>
            {option?.nativeName || option?.englishName || culture}
          </option>
        );
      })}
    </select>
  );

  if (variant === "auth") {
    return (
      <div className="auth-language">
        <label htmlFor="auth-language">{label}</label>
        {selector}
      </div>
    );
  }

  const selectedOption = cultureOptions[cultureTag];
  return (
    <div className="header-culture-selector">
      <span className="culture-flag" aria-hidden="true">{selectedOption?.flagEmoji || "🌐"}</span>
      {selector}
    </div>
  );
}
