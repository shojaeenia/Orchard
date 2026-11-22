"use client";

import { useEffect, useMemo, useState } from "react";

type FieldDefinition = { name: string; displayName: string; fieldType: string; settings: Record<string, unknown> };
type PartDefinition = { name: string; settings: Record<string, unknown>; fields: FieldDefinition[] };
type ContentTypeDefinition = { name: string; displayName: string; settings: Record<string, unknown>; parts: PartDefinition[] };
type ContentItem = { ContentItemId: string; DisplayText?: string; ContentType: string; Published?: boolean; [key: string]: any };

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init.headers || {}) }
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.error || payload?.title || "عملیات محتوا انجام نشد.");
  return payload as T;
}

function emptyContent(definition: ContentTypeDefinition | undefined) {
  if (!definition) return {};
  return Object.fromEntries(definition.parts.map(part => [
    part.name,
    Object.fromEntries(part.fields.map(field => [field.name, {}]))
  ]));
}

export default function DynamicContentManager() {
  const [definitions, setDefinitions] = useState<ContentTypeDefinition[]>([]);
  const [contentType, setContentType] = useState("");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [displayText, setDisplayText] = useState("");
  const [contentJson, setContentJson] = useState("{}");
  const [published, setPublished] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedDefinition = useMemo(
    () => definitions.find(x => x.name === contentType),
    [definitions, contentType]
  );

  async function loadItems(type = contentType) {
    if (!type) { setItems([]); return; }
    const result = await request<{ items: ContentItem[] }>(`/api/cms/items/${encodeURIComponent(type)}`);
    setItems(result.items || []);
  }

  useEffect(() => {
    let active = true;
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
    setSelectedId("");
    setEditing(false);
    setError("");
    loadItems(contentType).catch(e => setError(e instanceof Error ? e.message : "دریافت محتوا ناموفق بود."));
  }, [contentType]);

  function createItem() {
    setSelectedId("");
    setDisplayText("");
    setContentJson(JSON.stringify(emptyContent(selectedDefinition), null, 2));
    setPublished(false);
    setEditing(true);
    setError("");
    setNotice("");
  }

  async function editItem(id: string) {
    setBusy(true);
    setError("");
    try {
      const item = await request<ContentItem>(`/api/cms/items/${encodeURIComponent(contentType)}/${encodeURIComponent(id)}`);
      const partNames = new Set((selectedDefinition?.parts || []).map(x => x.name));
      const content = Object.fromEntries(Object.entries(item).filter(([key]) => partNames.has(key)));
      setSelectedId(id);
      setDisplayText(item.DisplayText || "");
      setContentJson(JSON.stringify(content, null, 2));
      setPublished(Boolean(item.Published));
      setEditing(true);
      setNotice("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "دریافت آیتم ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const content = JSON.parse(contentJson);
      if (!content || Array.isArray(content) || typeof content !== "object")
        throw new Error("محتوای هر آیتم باید یک شیء JSON باشد.");
      const payload = { displayText, content, published };
      const url = `/api/cms/items/${encodeURIComponent(contentType)}${selectedId ? `/${encodeURIComponent(selectedId)}` : ""}`;
      await request(url, { method: selectedId ? "PUT" : "POST", body: JSON.stringify(payload) });
      await loadItems();
      setEditing(false);
      setSelectedId("");
      setNotice("محتوا با موفقیت در OrchardCore ذخیره شد.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "ذخیره محتوا ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteItem(id: string) {
    if (!window.confirm("این Content Item از OrchardCore حذف شود؟")) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await request(`/api/cms/items/${encodeURIComponent(contentType)}/${encodeURIComponent(id)}`, { method: "DELETE" });
      await loadItems();
      if (selectedId === id) setEditing(false);
      setNotice("Content Item حذف شد.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "حذف محتوا ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="dynamic-cms">
    <section className="admin-panel">
      <div className="panel-heading">
        <div><h3>Content Definitionهای OrchardCore</h3><p>فهرست نوع محتوا، بخش‌ها و فیلدها مستقیماً از CMS دریافت می‌شود.</p></div>
        <button className="subtle-button" type="button" disabled={busy || !contentType} onClick={() => loadItems().catch(e => setError(String(e)))}>↻ بروزرسانی</button>
      </div>
      {error && <div className="admin-alert error">{error}</div>}
      {notice && <div className="admin-alert success">{notice}</div>}
      <div className="admin-form-grid">
        <label className="admin-field"><span>نوع محتوا</span>
          <select value={contentType} onChange={e => setContentType(e.target.value)}>
            {definitions.map(def => <option key={def.name} value={def.name}>{def.displayName} — {def.name}</option>)}
          </select>
        </label>
        <div className="admin-field"><span>تعداد آیتم‌های بارگذاری‌شده</span><strong>{items.length} / 200</strong></div>
      </div>
      {selectedDefinition && <div className="nested-editor">
        <div className="nested-title"><b>ساختار نوع محتوا</b><small>{selectedDefinition.parts.length} بخش</small></div>
        <div className="dynamic-schema">
          {selectedDefinition.parts.map(part => <article className="dynamic-schema-part" key={part.name}>
            <b>{part.name}</b>
            {part.fields.length ? <div className="dynamic-field-list">{part.fields.map(field =>
              <span key={field.name} title={field.fieldType}>{field.displayName} <small>{field.fieldType}</small></span>
            )}</div> : <small>بخش سیستمی یا بدون Content Field سفارشی</small>}
          </article>)}
          {!selectedDefinition.parts.length && <small>این نوع محتوا بخشی ندارد.</small>}
        </div>
      </div>}
      <div className="panel-heading dynamic-items-heading">
        <div><h3>آیتم‌های محتوا</h3><p>ایجاد، ویرایش، انتشار و حذف از طریق Content Manager اورچارد</p></div>
        <button className="btn btn-primary" type="button" disabled={!selectedDefinition || busy} onClick={createItem}>＋ آیتم جدید</button>
      </div>
      <div className="table-wrap">
        <table><thead><tr><th>عنوان</th><th>شناسه</th><th>وضعیت</th><th>عملیات</th></tr></thead>
          <tbody>{items.map(item => <tr key={item.ContentItemId}>
            <td>{item.DisplayText || "بدون عنوان"}</td>
            <td><code>{item.ContentItemId}</code></td>
            <td><span className={`status ${item.Published ? "green" : "orange"}`}>{item.Published ? "منتشرشده" : "پیش‌نویس"}</span></td>
            <td><button className="table-action" type="button" disabled={busy} onClick={() => editItem(item.ContentItemId)}>ویرایش</button>
              <button className="table-action danger" type="button" disabled={busy} onClick={() => deleteItem(item.ContentItemId)}>حذف</button></td>
          </tr>)}</tbody>
        </table>
        {!items.length && <div className="empty-state">برای این نوع محتوا هنوز آیتمی وجود ندارد.</div>}
      </div>
    </section>
    {editing && <section className="admin-panel admin-editor">
      <div className="panel-heading"><div><h3>{selectedId ? "ویرایش Content Item" : "ایجاد Content Item"}</h3><p>فیلدها و بخش‌ها مطابق Definition بالا هستند. مقادیر هر Field را با ساختار JSON خود OrchardCore وارد کنید.</p></div>
        <button type="button" className="table-action" onClick={() => setEditing(false)}>بستن ×</button>
      </div>
      <form className="admin-form-grid" onSubmit={saveItem}>
        <label className="admin-field"><span>عنوان نمایشی</span><input required maxLength={500} value={displayText} onChange={e => setDisplayText(e.target.value)} /></label>
        <label className="admin-field dynamic-json-field"><span>محتوای بخش‌ها (JSON)</span>
          <textarea required spellCheck={false} rows={18} value={contentJson} onChange={e => setContentJson(e.target.value)} />
        </label>
        <label className="check-field"><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /> انتشار پس از ذخیره</label>
        <div className="form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? "در حال ذخیره..." : "ذخیره در OrchardCore"}</button>
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => setEditing(false)}>انصراف</button></div>
      </form>
    </section>}
  </div>;
}
