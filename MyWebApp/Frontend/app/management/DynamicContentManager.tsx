"use client";

import { useEffect, useMemo, useState } from "react";

type FieldDefinition = { name: string; displayName: string; fieldType: string; settings: Record<string, any> };
type PartDefinition = { name: string; settings: Record<string, any>; fields: FieldDefinition[] };
type ContentTypeDefinition = { name: string; displayName: string; settings: Record<string, any>; parts: PartDefinition[] };
type ContentItem = { ContentItemId: string; DisplayText?: string; ContentType: string; Published?: boolean; [key: string]: any };
type MediaEntry = { name: string; filePath?: string; directoryPath?: string; url?: string; mime?: string; isDirectory: boolean; size: number };

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init.headers || {}) }
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.error || payload?.title || (response.status === 401 || response.status === 403
    ? "دسترسی OrchardCore برای این عملیات کافی نیست. نقش کاربر و مجوزهای Media را بررسی کنید."
    : "عملیات محتوا انجام نشد."));
  return payload as T;
}

const fieldValue = (field: FieldDefinition): any => {
  switch (field.fieldType) {
    case "TextField": return { Text: "" };
    case "NumericField": return { Value: null };
    case "BooleanField": return { Value: false };
    case "DateTimeField": return { Value: "" };
    case "HtmlField": return { Html: "" };
    case "MarkdownField": return { Markdown: "" };
    case "LinkField": return { Url: "", Text: "" };
    case "MediaField": return { Paths: [], MediaTexts: [] };
    case "ContentPickerField": return { ContentItemIds: [] };
    default: return null;
  }
};

function emptyContent(definition: ContentTypeDefinition | undefined) {
  if (!definition) return {};
  return Object.fromEntries(definition.parts.filter(part => part.fields.length > 0).map(part => [
    part.name,
    Object.fromEntries(part.fields.flatMap(field => {
      const value = fieldValue(field);
      return value === null ? [] : [[field.name, value]];
    }))
  ]));
}

function getFieldSettings(field: FieldDefinition): Record<string, any> {
  return field.settings?.[field.fieldType + "Settings"] || {};
}

function readValue(value: any, key: string, fallback: any = "") {
  return value && value[key] !== undefined && value[key] !== null ? value[key] : fallback;
}

function MediaPicker({ field, value, onChange }: {
  field: FieldDefinition; value: any; onChange: (next: any) => void;
}) {
  const [open, setOpen] = useState(false);
  const [folder, setFolder] = useState("");
  const [entries, setEntries] = useState<MediaEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const settings = getFieldSettings(field);
  const multiple = Boolean(settings.Multiple);
  const mediaTypes: string[] = settings.MediaTypes || [];
  const editor = String(settings.Editor || "Standard");
  const paths: string[] = Array.isArray(value?.Paths) ? value.Paths : [];
  const mediaTexts: string[] = Array.isArray(value?.MediaTexts) ? value.MediaTexts : [];
  const allowMediaText = Boolean(settings.AllowMediaText);

  const matchesType = (entry: MediaEntry) => {
    if (!mediaTypes.length) return true;
    return mediaTypes.some(type => {
      const mime = (entry.mime || "").toLowerCase();
      if (type.toLowerCase() === "image") return mime.startsWith("image/");
      if (type.toLowerCase() === "video") return mime.startsWith("video/");
      if (type.toLowerCase() === "audio") return mime.startsWith("audio/");
      if (type.toLowerCase() === "document") return !mime.startsWith("image/") && !mime.startsWith("video/") && !mime.startsWith("audio/");
      return mime.includes(type.toLowerCase());
    });
  };

  async function browse(path = folder) {
    setLoading(true); setError("");
    try {
      const query = new URLSearchParams({ path, extensions: "" });
      const result = await request<{ folders: MediaEntry[]; files: MediaEntry[] }>(`/api/media/GetDirectoryContent?${query.toString()}`);
      setFolder(path);
      setEntries([...(result.folders || []), ...(result.files || []).filter(matchesType)]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت فایل‌های Media Library ناموفق بود.");
    } finally { setLoading(false); }
  }

  function select(entry: MediaEntry) {
    if (entry.isDirectory) { void browse(entry.directoryPath || ""); return; }
    if (!entry.filePath) return;
    const filePath = entry.filePath;
    const nextPaths = multiple ? [...paths.filter(x => x !== filePath), filePath] : [filePath];
    const nextTexts = nextPaths.map(path => {
      const oldIndex = paths.indexOf(path);
      return oldIndex >= 0 ? (mediaTexts[oldIndex] || "") : "";
    });
    onChange({ ...value, Paths: nextPaths, MediaTexts: nextTexts });
    if (!multiple) setOpen(false);
  }

  function remove(path: string) {
    const index = paths.indexOf(path);
    onChange({ ...value, Paths: paths.filter(x => x !== path), MediaTexts: mediaTexts.filter((_, i) => i !== index) });
  }

  if (editor.toLowerCase() === "attached") {
    return <div className="dynamic-field-note">ویرایشگر Attached برای این فیلد انتخاب شده است. این حالت فایل را در پوشه اختصاصی همان Content Item ذخیره می‌کند و از آپلودر رسمی Orchard استفاده می‌کند؛ انتخاب‌گر عمومی Media Library برای آن جایگزین نمی‌شود.</div>;
  }

  return <div className="dynamic-media-field">
    <div className="dynamic-selected-media">
      {paths.map((path, index) => <div className="dynamic-media-item" key={path}>
        <span>{path}</span>
        {allowMediaText && <input aria-label="متن رسانه" placeholder="متن جایگزین / توضیح رسانه" value={mediaTexts[index] || ""}
          onChange={e => onChange({ ...value, MediaTexts: paths.map((_, i) => i === index ? e.target.value : (mediaTexts[i] || "")) })} />}
        <button type="button" className="table-action danger" onClick={() => remove(path)}>حذف</button>
      </div>)}
      {!paths.length && <small>رسانه‌ای انتخاب نشده است.</small>}
    </div>
    <button type="button" className="subtle-button" onClick={() => { setOpen(true); void browse(""); }}>
      انتخاب از Media Library Orchard
    </button>
    {open && <div className="dynamic-picker-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <section className="dynamic-picker" role="dialog" aria-modal="true" aria-label="انتخاب رسانه از OrchardCore">
        <div className="panel-heading"><div><h3>Media Library OrchardCore</h3><p>{folder || "پوشه اصلی"} · {multiple ? "امکان انتخاب چند فایل" : "انتخاب یک فایل"} · {mediaTypes.join("، ") || "همه انواع"} · {editor.toLowerCase() === "gallery" ? "نمای گالری" : "نمای استاندارد"}</p></div>
          <button type="button" className="table-action" onClick={() => setOpen(false)}>بستن ×</button></div>
        {error && <div className="admin-alert error">{error}</div>}
        <div className="dynamic-picker-toolbar">
          <button type="button" className="subtle-button" disabled={!folder || loading} onClick={() => void browse(folder.split("/").slice(0, -1).join("/"))}>پوشه بالاتر</button>
          <button type="button" className="subtle-button" disabled={loading} onClick={() => void browse("")}>ریشه</button>
          <button type="button" className="subtle-button" disabled={loading} onClick={() => void browse(folder)}>بازخوانی</button>\n          <a className="subtle-button" href="/Admin/Media" target="_blank" rel="noreferrer">مدیریت و بارگذاری در Orchard ↗</a>
        </div>
        {loading ? <p>در حال دریافت فهرست رسانه‌ها...</p> : <div className={"dynamic-media-grid " + (editor.toLowerCase() === "gallery" ? "gallery" : "standard")}>
          {entries.map(entry => <button type="button" key={entry.directoryPath || entry.filePath || entry.name} className="dynamic-media-choice" onClick={() => select(entry)}>
            {entry.isDirectory ? <span className="dynamic-media-icon">📁</span> : entry.mime?.startsWith("image/") ?
              <img src={entry.url} alt="" loading="lazy" /> : <span className="dynamic-media-icon">📄</span>}
            <span>{entry.name}</span>
          </button>)}
          {!entries.length && <p>در این پوشه فایلی مطابق محدودیت نوع رسانه این فیلد وجود ندارد.</p>}
        </div>}
        {multiple && <div className="form-actions"><button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>تأیید انتخاب‌ها ({paths.length})</button></div>}
      </section>
    </div>}
  </div>;
}

function ContentPicker({ field, value, definitions, onChange, typeLabel }: {
  field: FieldDefinition; value: any; definitions: ContentTypeDefinition[]; onChange: (next: any) => void;
  typeLabel: (type: ContentTypeDefinition) => string;
}) {
  const settings = getFieldSettings(field);
  const allowed: string[] = settings.DisplayedContentTypes || [];
  const multiple = Boolean(settings.Multiple);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const ids: string[] = Array.isArray(value?.ContentItemIds) ? value.ContentItemIds : [];
  const types = definitions.filter(x => !allowed.length || allowed.includes(x.name));

  useEffect(() => {
    let active = true;
    if (!types.length) { setItems([]); return; }
    setLoading(true);
    Promise.all(types.map(type => request<{ items: ContentItem[] }>(`/api/cms/items/${encodeURIComponent(type.name)}`)))
      .then(results => { if (active) setItems(results.flatMap(x => x.items || [])); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "دریافت آیتم‌های قابل ارجاع ناموفق بود."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [field.name, allowed.join("|")]);

  const selected = ids.map(id => items.find(item => item.ContentItemId === id)).filter(Boolean) as ContentItem[];
  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter(x => x !== id) : multiple ? [...ids, id] : [id];
    onChange({ ...value, ContentItemIds: next });
  }

  return <div className="dynamic-content-picker">
    {error && <div className="admin-alert error">{error}</div>}
    <div className="dynamic-selected-media">{selected.map(item => <div className="dynamic-media-item" key={item.ContentItemId}>
      <span>{item.DisplayText || item.ContentItemId} <small>({item.ContentType})</small></span>
      <button type="button" className="table-action danger" onClick={() => toggle(item.ContentItemId)}>حذف</button>
    </div>)}</div>
    <select multiple={multiple} size={multiple ? 6 : 1} value={multiple ? ids : (ids[0] || "")}
      disabled={loading || !types.length}
      onChange={e => {
        if (multiple) onChange({ ...value, ContentItemIds: Array.from(e.target.selectedOptions).map(x => x.value) });
        else onChange({ ...value, ContentItemIds: e.target.value ? [e.target.value] : [] });
      }}>
      {!multiple && <option value="">انتخاب آیتم...</option>}
      {items.map(item => <option key={item.ContentItemId} value={item.ContentItemId}>{item.DisplayText || "بدون عنوان"} — {item.ContentType}{item.Published ? "" : " (پیش‌نویس)"}</option>)}
    </select>
    <small>{loading ? "در حال دریافت آیتم‌ها..." : `انواع مجاز: ${types.map(typeLabel).join("، ") || "تعریف نشده"}`}</small>
  </div>;
}

function FieldEditor({ field, value, definitions, onChange, typeLabel }: {
  field: FieldDefinition; value: any; definitions: ContentTypeDefinition[]; onChange: (next: any) => void;
  typeLabel: (type: ContentTypeDefinition) => string;
}) {
  const type = field.fieldType;
  const label = field.displayName || field.name;
  const required = Boolean(getFieldSettings(field).Required);
  if (type === "TextField") return <label className="admin-field"><span>{label}{required ? " *" : ""}</span>
    <input required={required} value={readValue(value, "Text")} onChange={e => onChange({ ...value, Text: e.target.value })} /></label>;
  if (type === "NumericField") return <label className="admin-field"><span>{label}{required ? " *" : ""}</span>
    <input type="number" step="any" required={required} value={readValue(value, "Value", "")} onChange={e => onChange({ ...value, Value: e.target.value === "" ? null : Number(e.target.value) })} /></label>;
  if (type === "BooleanField") return <label className="check-field"><input type="checkbox" checked={Boolean(value?.Value)} onChange={e => onChange({ ...value, Value: e.target.checked })} /> {label}</label>;
  if (type === "DateTimeField") return <label className="admin-field"><span>{label}</span>
    <input type="datetime-local" value={readValue(value, "Value")} onChange={e => onChange({ ...value, Value: e.target.value })} /></label>;
  if (type === "HtmlField") return <label className="admin-field"><span>{label} (HTML)</span>
    <textarea rows={7} value={readValue(value, "Html")} onChange={e => onChange({ ...value, Html: e.target.value })} /></label>;
  if (type === "MarkdownField") return <label className="admin-field"><span>{label} (Markdown)</span>
    <textarea rows={7} value={readValue(value, "Markdown")} onChange={e => onChange({ ...value, Markdown: e.target.value })} /></label>;
  if (type === "LinkField") return <div className="admin-form-grid">
    <label className="admin-field"><span>{label} — نشانی</span><input type="url" value={readValue(value, "Url")} onChange={e => onChange({ ...value, Url: e.target.value })} /></label>
    <label className="admin-field"><span>{label} — متن لینک</span><input value={readValue(value, "Text")} onChange={e => onChange({ ...value, Text: e.target.value })} /></label>
  </div>;
  if (type === "MediaField") return <div className="admin-field"><span>{label}{required ? " *" : ""}</span>
    <MediaPicker field={field} value={value || { Paths: [], MediaTexts: [] }} onChange={onChange} /></div>;
  if (type === "ContentPickerField") return <div className="admin-field"><span>{label}{required ? " *" : ""}</span>
    <ContentPicker field={field} value={value || { ContentItemIds: [] }} definitions={definitions} onChange={onChange} typeLabel={typeLabel} /></div>;
  return <div className="dynamic-field-note"><b>{label} — {type}</b><p>ویرایش مستقیم این نوع فیلد در فرم عمومی هنوز پشتیبانی نمی‌شود. مقدار فعلی بدون تغییر حفظ می‌شود تا داده OrchardCore آسیب نبیند.</p></div>;
}

export default function DynamicContentManager() {
  const [definitions, setDefinitions] = useState<ContentTypeDefinition[]>([]);
  const [contentType, setContentType] = useState("");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [displayText, setDisplayText] = useState("");
  const [content, setContent] = useState<Record<string, any>>({});
  const [published, setPublished] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [uiResources, setUiResources] = useState<Record<string, string>>({});
  const [uiCulture, setUiCulture] = useState("fa-IR");
  const fieldLabel = (field: FieldDefinition) => uiResources["field" + field.name] || (uiCulture.startsWith("fa") ? field.displayName || field.name : field.name);
  const typeLabel = (type: ContentTypeDefinition) => uiResources["contentType" + type.name] || (uiCulture.startsWith("fa") ? type.displayName || type.name : type.name);

  const selectedDefinition = useMemo(() => definitions.find(x => x.name === contentType), [definitions, contentType]);
  const filteredItems = useMemo(() => items.filter(item => (item.DisplayText || "").toLowerCase().includes(search.toLowerCase()) ||
    item.ContentItemId.toLowerCase().includes(search.toLowerCase())), [items, search]);

  async function loadItems(type = contentType) {
    if (!type) { setItems([]); return; }
    const result = await request<{ items: ContentItem[] }>(`/api/cms/items/${encodeURIComponent(type)}`);
    setItems(result.items || []);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/site/ui-resources", { credentials: "same-origin", cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(payload => { if (active && payload) { setUiResources(payload.resources || {}); setUiCulture(payload.culture || "fa-IR"); } })
      .catch(() => {});
    request<{ items: ContentTypeDefinition[] }>("/api/cms/definitions")
      .then(result => {
        if (!active) return;
        const list = result.items || [];
        setDefinitions(list);
        if (list.length) setContentType(list[0].name);
      })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "دریافت Content Definitionها ناموفق بود."); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!contentType) return;
    setSelectedId(""); setEditing(false); setError("");
    loadItems(contentType).catch(e => setError(e instanceof Error ? e.message : "دریافت آیتم‌ها ناموفق بود."));
  }, [contentType]);

  function createItem() {
    setSelectedId(""); setDisplayText(""); setContent(emptyContent(selectedDefinition));
    setPublished(false); setEditing(true); setError(""); setNotice("");
  }

  async function editItem(id: string) {
    setBusy(true); setError("");
    try {
      const responseItem = await request<ContentItem>(`/api/cms/items/${encodeURIComponent(contentType)}/${encodeURIComponent(id)}`);
      // The CMS endpoint may return either a flattened item or OrchardCore's
      // native ContentItem envelope. Read the parts from both shapes.
      const envelope = responseItem as any;
      const item = (envelope?.ContentItem || envelope?.contentItem || envelope?.item || responseItem) as ContentItem;
      const contentRoot = (item as any)?.Content || (item as any)?.content || envelope?.Content || envelope?.content || item;
      const partNames = new Set((selectedDefinition?.parts || []).map(part => part.name));
      const itemContent = Object.fromEntries(
        Array.from(partNames).flatMap(name => {
          const camelName = name.charAt(0).toLowerCase() + name.slice(1);
          const value = contentRoot?.[name] ?? contentRoot?.[camelName] ?? (item as any)?.[name] ?? (item as any)?.[camelName];
          return value === undefined ? [] : [[name, value]];
        })
      );
      setSelectedId(id);
      setDisplayText(item.DisplayText ?? (item as any).displayText ?? envelope?.DisplayText ?? envelope?.displayText ?? "");
      setContent(itemContent);
      setPublished(Boolean(item.Published ?? (item as any).published ?? envelope?.Published ?? envelope?.published));
      setEditing(true);
      setNotice("");
    } catch (e) { setError(e instanceof Error ? e.message : "دریافت آیتم ناموفق بود."); }
    finally { setBusy(false); }
  }

  function updateField(partName: string, fieldName: string, next: any) {
    setContent(current => ({ ...current, [partName]: { ...(current[partName] || {}), [fieldName]: next } }));
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      for (const part of selectedDefinition?.parts || []) {
        for (const field of part.fields) {
          if (!getFieldSettings(field).Required) continue;
          const value = content[part.name]?.[field.name];
          const isEmpty = field.fieldType === "MediaField" ? !(value?.Paths?.length) :
            field.fieldType === "ContentPickerField" ? !(value?.ContentItemIds?.length) :
            field.fieldType === "BooleanField" ? value?.Value === undefined :
            field.fieldType === "NumericField" ? value?.Value === null || value?.Value === undefined :
            field.fieldType === "LinkField" ? !value?.Url :
            field.fieldType === "HtmlField" ? !value?.Html?.trim() :
            field.fieldType === "MarkdownField" ? !value?.Markdown?.trim() :
            field.fieldType === "DateTimeField" ? !value?.Value :
            !value?.Text?.trim();
          if (isEmpty) throw new Error("فیلد الزامی «" + fieldLabel(field) + "» در بخش «" + part.name + "» تکمیل نشده است.");
        }
      }
      const payload = { displayText, content, published };
      const url = `/api/cms/items/${encodeURIComponent(contentType)}${selectedId ? `/${encodeURIComponent(selectedId)}` : ""}`;
      await request(url, { method: selectedId ? "PUT" : "POST", body: JSON.stringify(payload) });
      await loadItems(); setEditing(false); setSelectedId("");
      setNotice("Content Item در OrchardCore ذخیره شد. با بارگذاری مجدد، آخرین نسخه Orchard نمایش داده می‌شود.");
    } catch (e) { setError(e instanceof Error ? e.message : "ذخیره محتوا ناموفق بود."); }
    finally { setBusy(false); }
  }

  async function deleteItem(id: string) {
    if (!window.confirm("این Content Item از OrchardCore حذف شود؟")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await request(`/api/cms/items/${encodeURIComponent(contentType)}/${encodeURIComponent(id)}`, { method: "DELETE" });
      await loadItems(); if (selectedId === id) setEditing(false); setNotice("Content Item حذف شد.");
    } catch (e) { setError(e instanceof Error ? e.message : "حذف محتوا ناموفق بود."); }
    finally { setBusy(false); }
  }

  return <div className="dynamic-cms">
    <section className="admin-panel">
      <div className="panel-heading">
        <div><h3>مدیریت محتوای OrchardCore</h3><p>تعریف‌ها و آیتم‌ها مستقیماً از OrchardCore خوانده می‌شوند؛ ذخیره و انتشار نیز روی همان Content Item انجام می‌شود.</p></div>
        <div className="form-actions">
          {definitions.some(definition => definition.name === "SiteResource") && <button className="subtle-button" type="button"
            disabled={busy} onClick={() => setContentType("SiteResource")}>مدیریت منابع سایت</button>}
          <button className="subtle-button" type="button" disabled={busy || !contentType} onClick={() => loadItems().catch(e => setError(String(e)))}>↻ بازخوانی</button>
        </div>
      </div>
      {error && <div className="admin-alert error">{error}</div>}
      {notice && <div className="admin-alert success">{notice}</div>}
      <div className="admin-form-grid">
        <label className="admin-field"><span>نوع محتوا</span><select value={contentType} onChange={e => setContentType(e.target.value)}>
          {definitions.map(def => <option key={def.name} value={def.name}>{typeLabel(def)}</option>)}
        </select></label>
        <label className="admin-field"><span>جستجوی آیتم</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="عنوان یا شناسه..." /></label>
        <div className="admin-field"><span>آیتم‌های بارگذاری‌شده</span><strong>{items.length} / {contentType === "SiteResource" ? 1000 : 200}</strong></div>
      </div>
      <div className="panel-heading dynamic-items-heading">
        <div><h3>آیتم‌های محتوا</h3><p>فهرست شامل آخرین نسخه‌های Content Item در OrchardCore است.</p></div>
        <button className="btn btn-primary" type="button" disabled={!selectedDefinition || busy} onClick={createItem}>＋ آیتم جدید</button>
      </div>
      <div className="table-wrap">
        <table><thead><tr><th>عنوان</th>{contentType === "SiteResource" && <th>مقدار منبع</th>}<th>زبان</th><th>شناسه</th><th>وضعیت</th><th>عملیات</th></tr></thead>
          <tbody>{filteredItems.map(item => <tr key={item.ContentItemId}>
            <td>{item.DisplayText || "بدون عنوان"}</td>{contentType === "SiteResource" && <td className="site-resource-value">{item.SiteResource?.Value?.Text || "—"}</td>}<td>{item.LocalizationPart?.Culture || "—"}</td><td><code>{item.ContentItemId}</code></td>
            <td><span className={`status ${item.Published ? "green" : "orange"}`}>{item.Published ? "منتشرشده" : "پیش‌نویس"}</span></td>
            <td><button className="table-action" type="button" disabled={busy} onClick={() => editItem(item.ContentItemId)}>ویرایش</button>
              <button className="table-action danger" type="button" disabled={busy} onClick={() => deleteItem(item.ContentItemId)}>حذف</button></td>
          </tr>)}</tbody></table>
        {!filteredItems.length && <div className="empty-state">آیتمی مطابق جستجو وجود ندارد.</div>}
      </div>
    </section>
    {editing && selectedDefinition && <div className="dynamic-editor-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setEditing(false); }}>
      <section className="dynamic-editor-modal" role="dialog" aria-modal="true" aria-labelledby="dynamic-editor-title">
        <div className="panel-heading"><div><h3 id="dynamic-editor-title">{selectedId ? "ویرایش Content Item" : "ایجاد Content Item"}</h3>
          <p>فیلدهای شناخته‌شده بر اساس Field Type و Settings واقعی OrchardCore نمایش داده می‌شوند.</p></div>
          <button type="button" className="table-action" disabled={busy} onClick={() => setEditing(false)}>بستن ×</button></div>
        {error && <div className="admin-alert error">{error}</div>}
        <form className="admin-form-grid" onSubmit={saveItem}>
          <label className="admin-field"><span>عنوان نمایشی</span><input required maxLength={500} value={displayText} onChange={e => setDisplayText(e.target.value)} /></label>
          {selectedDefinition.parts.map(part => <fieldset className="dynamic-schema-part dynamic-edit-part" key={part.name}>
            <legend>{part.name}</legend>
            {part.fields.length ? part.fields.map(field => <FieldEditor key={field.name} field={{ ...field, displayName: fieldLabel(field) }}
              value={content[part.name]?.[field.name] ?? fieldValue(field)} definitions={definitions} typeLabel={typeLabel}
              onChange={next => updateField(part.name, field.name, next)} />) : <small>بخش سیستمی یا بدون فیلد قابل ویرایش.</small>}
          </fieldset>)}
          <label className="check-field"><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /> انتشار پس از ذخیره</label>
          <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? "در حال ذخیره..." : "ذخیره در OrchardCore"}</button>
            <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => setEditing(false)}>انصراف</button></div>
        </form>
      </section>
    </div>}
  </div>;
}
