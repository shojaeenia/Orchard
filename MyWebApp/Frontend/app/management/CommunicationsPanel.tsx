"use client";
import { useEffect, useState } from "react";

type Provider = { id:number; name:string; channel:string; settingsJson:string; isEnabled:boolean; hasSecrets:boolean };
type Policy = { eventKey:string; isEnabled:boolean; channels:string[]; template:string };
type Delivery = {id:number;eventKey:string;channel:string;status:string;attemptCount:number;createdUtc:string;destination:string;lastError?:string|null};
const channelNames:Record<string,string>={Sms:"پیامک",Bale:"بله",Email:"ایمیل"};
const eventNames:Record<string,string>={LoginTwoFactor:"کد ورود دومرحله‌ای (2FA)",ProductOrderRegistered:"ثبت سفارش محصول",WarrantyStarted:"شروع گارانتی"};
const emptySettings = '{"endpoint":"","sender":""}';

export default function CommunicationsPanel(){
 const [providers,setProviders]=useState<Provider[]>([]);
 const [policies,setPolicies]=useState<Policy[]>([]); const [deliveries,setDeliveries]=useState<Delivery[]>([]);\n const [testDestinations,setTestDestinations]=useState<Record<number,string>>({});
 const [name,setName]=useState(""); const [channel,setChannel]=useState("Sms");
 const [settings,setSettings]=useState(emptySettings); const [secretName,setSecretName]=useState("ApiKey");
 const [secretValue,setSecretValue]=useState(""); const [secretName2,setSecretName2]=useState("Password"); const [secretValue2,setSecretValue2]=useState(""); const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState(""); const [error,setError]=useState("");
 async function api<T>(url:string,init:RequestInit={}):Promise<T>{
  const response=await fetch(url,{...init,credentials:"include",headers:{"Content-Type":"application/json",...(init.headers||{})}});
  const body=response.status===204?null:await response.json().catch(()=>null);
  if(!response.ok)throw new Error(body?.error||"عملیات انجام نشد.");
  return body as T;
 }
 async function load(){setError("");try{const [p,r,d]=await Promise.all([api<Provider[]>("/api/admin/communications/providers"),api<Policy[]>("/api/admin/communications/policies"),api<Delivery[]>("/api/admin/communications/deliveries")]);setProviders(p);setPolicies(r);setDeliveries(d);}catch(e){setError(e instanceof Error?e.message:"دریافت تنظیمات ارتباطات ناموفق بود.");}}
 useEffect(()=>{void load();},[]);
 async function addProvider(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");setNotice("");try{
  let parsed:unknown;try{parsed=JSON.parse(settings);if(!parsed||Array.isArray(parsed)||typeof parsed!=="object")throw new Error();}catch{throw new Error("تنظیمات باید JSON معتبر از نوع شیء باشد.");}
  await api("/api/admin/communications/providers",{method:"POST",body:JSON.stringify({name,channel,settingsJson:JSON.stringify(parsed),secrets:Object.fromEntries([[secretName,secretValue],[secretName2,secretValue2]].filter(([,value])=>value))})});
  setName("");setSecretValue("");setSecretValue2("");setNotice("اطلاعات ارائه‌دهنده ذخیره شد. برای ارسال واقعی، تنظیمات و مقصد را با پیام آزمایشی بررسی کنید.");await load();
 }catch(e){setError(e instanceof Error?e.message:"ذخیره ارائه‌دهنده ناموفق بود.");}finally{setBusy(false);}}
 async function toggleProvider(p:Provider){setBusy(true);setError("");try{await api("/api/admin/communications/providers/"+p.id,{method:"PUT",body:JSON.stringify({isEnabled:!p.isEnabled})});await load();}catch(e){setError(e instanceof Error?e.message:"تغییر وضعیت ناموفق بود.");}finally{setBusy(false);}}
 async function testProvider(p:Provider){const destination=testDestinations[p.id]?.trim();if(!destination){setError("مقصد آزمایش را وارد کنید.");return;}setBusy(true);setError("");setNotice("");try{await api("/api/admin/communications/providers/"+p.id+"/test",{method:"POST",body:JSON.stringify({destination,message:"پیام آزمایشی سامانه"})});setNotice("درخواست ارسال آزمایشی با موفقیت به ارائه‌دهنده تحویل شد.");await load();}catch(e){setError(e instanceof Error?e.message:"ارسال آزمایشی ناموفق بود.");}finally{setBusy(false);}}
 async function retryDelivery(id:number){setBusy(true);setError("");try{await api("/api/admin/communications/deliveries/"+id+"/retry",{method:"POST",body:"{}"});setNotice("اعلان برای تلاش مجدد در صف قرار گرفت.");await load();}catch(e){setError(e instanceof Error?e.message:"تلاش مجدد ناموفق بود.");}finally{setBusy(false);}}
 async function savePolicy(policy:Policy){setBusy(true);setError("");setNotice("");try{await api("/api/admin/communications/policies/"+policy.eventKey,{method:"PUT",body:JSON.stringify(policy)});setNotice(policy.eventKey==="LoginTwoFactor"?"تنظیمات کانال ذخیره شد؛ فعال‌سازی 2FA تا تکمیل جریان امن OTP مسدود است.":"سیاست اعلان ذخیره شد.");await load();}catch(e){setError(e instanceof Error?e.message:"ذخیره سیاست ناموفق بود.");}finally{setBusy(false);}}
 function changePolicy(key:string,patch:Partial<Policy>){setPolicies(current=>current.map(p=>p.eventKey===key?{...p,...patch}:p));}
 return <div className="admin-stack">
  {notice&&<div className="admin-alert success" role="status">{notice}</div>}{error&&<div className="admin-alert error" role="alert">{error}</div>}
  <section className="admin-panel"><div className="panel-heading"><div><h3>ارائه‌دهندگان ارتباطی</h3><p>ثبت تنظیمات پیامک، پیام‌رسان بله و ایمیل؛ مقادیر محرمانه در سرور محافظت و در پاسخ‌ها مخفی می‌شوند.</p></div><span className="status green">آداپتورهای ارسال آماده آزمون</span></div>
   <form className="admin-form-grid" onSubmit={addProvider}>
    <label className="admin-field"><span>نام نمایشی</span><input required maxLength={120} value={name} onChange={e=>setName(e.target.value)} placeholder="مثلاً سرویس پیامک اصلی"/></label>
    <label className="admin-field"><span>کانال</span><select value={channel} onChange={e=>{setChannel(e.target.value);setSecretName(e.target.value==="Email"?"Username":e.target.value==="Bale"?"BotToken":"ApiKey");setSecretName2("Password");setSecretValue("");setSecretValue2("");setSettings(e.target.value==="Email"?'{"Host":"","Port":587,"From":"","EnableSsl":true}':e.target.value==="Bale"?'{"DefaultChatId":""}':'{"Endpoint":"","Sender":""}');}}><option value="Sms">پیامک</option><option value="Bale">بله</option><option value="Email">ایمیل</option></select></label>
    <label className="admin-field"><span>نام کلید محرمانه</span><input value={secretName} onChange={e=>setSecretName(e.target.value)} maxLength={80}/></label>
    <label className="admin-field"><span>کلید محرمانه اول</span><input value={secretName} onChange={e=>setSecretName(e.target.value)} maxLength={80}/></label>
    <label className="admin-field"><span>مقدار محرمانه اول</span><input type="password" autoComplete="new-password" value={secretValue} onChange={e=>setSecretValue(e.target.value)} placeholder="توکن یا نام کاربری؛ پس از ذخیره مخفی می‌شود"/></label>
    <label className="admin-field"><span>کلید محرمانه دوم</span><input value={secretName2} onChange={e=>setSecretName2(e.target.value)} maxLength={80}/></label>
    <label className="admin-field"><span>مقدار محرمانه دوم</span><input type="password" autoComplete="new-password" value={secretValue2} onChange={e=>setSecretValue2(e.target.value)} placeholder="مثلاً رمز SMTP"/></label>
    <label className="admin-field" style={{gridColumn:"1 / -1"}}><span>تنظیمات عمومی (JSON)</span><textarea rows={3} value={settings} onChange={e=>setSettings(e.target.value)} spellCheck={false}/></label>
    <div className="form-actions"><button className="btn btn-primary" disabled={busy||!name.trim()}>ذخیره ارائه‌دهنده</button></div>
   </form>
   <div className="table-wrap"><table><thead><tr><th>نام</th><th>کانال</th><th>تنظیمات</th><th>اطلاعات محرمانه</th><th>وضعیت</th><th>مقصد آزمایش</th><th>عملیات</th></tr></thead><tbody>{providers.map(p=><tr key={p.id}><td>{p.name}</td><td>{channelNames[p.channel]||p.channel}</td><td><code>{p.settingsJson}</code></td><td>{p.hasSecrets?"ثبت شده · مخفی":"ثبت نشده"}</td><td><span className={"status "+(p.isEnabled?"green":"orange")}>{p.isEnabled?"فعال":"غیرفعال"}</span></td><td><input aria-label={"مقصد آزمایش "+p.name} value={testDestinations[p.id]||""} onChange={e=>setTestDestinations(v=>({...v,[p.id]:e.target.value}))} placeholder={p.channel==="Email"?"email@example.com":p.channel==="Bale"?"شناسه چت بله":"شماره موبایل"}/></td><td><button className="table-action" disabled={busy||!p.isEnabled} onClick={()=>testProvider(p)}>ارسال آزمایشی</button> <button className="table-action" disabled={busy} onClick={()=>toggleProvider(p)}>{p.isEnabled?"غیرفعال‌سازی":"فعال‌سازی"}</button></td></tr>)}</tbody></table>{providers.length===0&&<div className="empty-state">هنوز ارائه‌دهنده‌ای ثبت نشده است.</div>}</div>
  </section>
  <section className="admin-panel"><div className="panel-heading"><div><h3>سیاست مرکزی اعلان‌ها</h3><p>برای هر رویداد می‌توان چند کانال را هم‌زمان انتخاب کرد. رویداد ثبت سفارش پس از ثبت موفق در صف پایدار قرار می‌گیرد؛ وضعیت ارسال در تاریخچه دیده می‌شود.</p></div></div>
   {policies.map(p=><article className="feedback-item" key={p.eventKey}><div><b>{eventNames[p.eventKey]||p.eventKey}</b><small>{p.eventKey}</small></div>
    <div className="form-actions">{Object.entries(channelNames).map(([key,label])=><label className="check-field" key={key}><input type="checkbox" checked={p.channels.includes(key)} onChange={e=>changePolicy(p.eventKey,{channels:e.target.checked?[...p.channels,key]:p.channels.filter(x=>x!==key)})}/>{label}</label>)}</div>
    <label className="admin-field"><span>قالب پیام</span><textarea rows={2} maxLength={4000} value={p.template} onChange={e=>changePolicy(p.eventKey,{template:e.target.value})} placeholder="متن پیام و متغیرهای رویداد"/></label>
    {p.eventKey==="LoginTwoFactor"?<p className="admin-alert">2FA به‌صورت پیش‌فرض خاموش می‌ماند. تا تکمیل صدور چالش، تأیید OTP و جلوگیری از صدور کوکی زودهنگام، امکان فعال‌سازی از این قسمت وجود ندارد.</p>:<label className="check-field"><input type="checkbox" checked={p.isEnabled} onChange={e=>changePolicy(p.eventKey,{isEnabled:e.target.checked})}/> فعال بودن سیاست اعلان</label>}
    <div className="form-actions"><button className="btn btn-primary" disabled={busy} onClick={()=>savePolicy(p)}>ذخیره سیاست</button></div>
   </article>)}
  </section>
  <section className="admin-panel"><div className="panel-heading"><div><h3>تاریخچه ارسال اعلان‌ها</h3><p>مقصدها به‌صورت ماسک‌شده نمایش داده می‌شوند؛ متن پیام و اطلاعات محرمانه در این فهرست قرار نمی‌گیرند.</p></div><button className="table-action" onClick={()=>void load()} disabled={busy}>بروزرسانی</button></div><div className="table-wrap"><table><thead><tr><th>رویداد</th><th>کانال</th><th>مقصد</th><th>وضعیت</th><th>تلاش</th><th>عملیات</th></tr></thead><tbody>{deliveries.map(d=><tr key={d.id}><td>{eventNames[d.eventKey]||d.eventKey}</td><td>{channelNames[d.channel]||d.channel}</td><td>{d.destination}</td><td><span className={"status "+(d.status==="Sent"?"green":"orange")}>{d.status}</span></td><td>{d.attemptCount}</td><td>{d.status==="Failed"&&<button className="table-action" disabled={busy} onClick={()=>retryDelivery(d.id)}>تلاش مجدد</button>}</td></tr>)}</tbody></table>{deliveries.length===0&&<div className="empty-state">هنوز ارسالی ثبت نشده است.</div>}</div></section>
  <div className="admin-alert">کلیدهای API، رمز SMTP و توکن ربات پس از ثبت قابل بازیابی از رابط مدیریت نیستند. برای جایگزینی آن‌ها مقدار جدید وارد کنید. ارسال آزمایشی فقط پس از فعال‌سازی ارائه‌دهنده انجام می‌شود. برای کانال بله باید شناسه چت معتبر مقصد وارد شود.</div>
 </div>;
}
