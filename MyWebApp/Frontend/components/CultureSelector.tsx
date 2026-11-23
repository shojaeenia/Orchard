"use client";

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

  const displayNames = new Intl.DisplayNames(cultureTag ? [cultureTag] : undefined, { type: "language" });

  const selector = (
    <select
      id={variant === "auth" ? "auth-language" : undefined}
      className={variant === "header" ? "language" : undefined}
      aria-label={label}
      value={cultureTag}
      disabled={supportedCultures.length === 0}
      onChange={event => changeCulture(event.target.value)}
    >
      {supportedCultures.map(culture => (
        <option key={culture} value={culture}>
          {displayNames.of(culture) || culture}
        </option>
      ))}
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

  return selector;
}
