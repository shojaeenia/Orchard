"use client";
import { FormEvent, useEffect, useMemo, useState } from "react";
import DynamicContentManager from "./DynamicContentManager";
import ContentRecipesPanel from "./ContentRecipesPanel";
import CommunicationsPanel from "./CommunicationsPanel";
import { loadSiteContent, type SiteContent } from "../../lib/site-content";
import { formatPersianDate } from "../../lib/date-format";
import ThemeSelector from "../../components/ThemeSelector";

type Section = "overview" | "content" | "orders" | "customers" | "feedback" | "surveys" | "messages" | "communications";
const sectionDefinitions:{id:Section;resource:keyof SiteContent;fallback:string;icon:string}[]=[
 {id:"overview",resource:"managementOverview",fallback:"نمای کلی",icon:"⌂"},
 {id:"content",resource:"managementContent",fallback:"مدیریت محتوا",icon:"◫"},
 {id:"orders",resource:"managementOrders",fallback:"سفارش‌ها",icon:"▤"},
 {id:"customers",resource:"managementCustomers",fallback:"مشتریان",icon:"♙"},
 {id:"feedback",resource:"managementFeedback",fallback:"بازخورد مشتریان",icon:"✉"},
 {id:"surveys",resource:"managementSurveys",fallback:"نظرسنجی‌ها",icon:"◎"},
 {id:"messages",resource:"managementMessages",fallback:"پیام‌های تماس",icon:"☷"},
 {id:"communications",resource:"managementContent",fallback:"ارتباطات و اعلان‌ها",icon:"♧"}
];
const statuses=["Submitted","UnderReview","Approved","Preparing","Shipped","Delivered","Rejected","Cancelled"];
const statusResources:Record<string,keyof SiteContent>={Submitted:"statusSubmitted",UnderReview:"statusUnderReview",Approved:"statusApproved",Preparing:"statusPreparing",Shipped:"statusShipped",Delivered:"statusDelivered",Rejected:"statusRejected",Cancelled:"statusCancelled"};
const dateFa=(value:string,_culture?:string)=>value?formatPersianDate(value,true):"";

export default function AdminPage(){
 const [ui,setUi]=useState<SiteContent|null>(null);
 const [active,setActive]=useState<Section>("overview");
 const [collapsed,setCollapsed]=useState(false);
 const [authorized,setAuthorized]=useState(false);
 const [checking,setChecking]=useState(true);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState("");
 const [error,setError]=useState("");
 const [overview,setOverview]=useState<any>(null);
 const [orders,setOrders]=useState<any[]>([]);
 const [customers,setCustomers]=useState<any[]>([]);
 const [feedback,setFeedback]=useState<any[]>([]);const [surveys,setSurveys]=useState<any[]>([]);const [surveyForm,setSurveyForm]=useState({code:"",title:"",description:"",questionText:"",followUpPrompt:"",metricType:"NPS",triggerEvent:"AfterOrderDelivered",isPublished:false,allowMultipleResponses:false});
 const [messages,setMessages]=useState<any[]>([]);
 const [orderStatus,setOrderStatus]=useState<Record<number,string>>({});
 const [orderNotes,setOrderNotes]=useState<Record<number,string>>({});
 const [messageFilter,setMessageFilter]=useState("Unread");
 const [surveyModalOpen,setSurveyModalOpen]=useState(false);

 async function api<T=any>(url:string,init:RequestInit={}):Promise<T>{
  const response=await fetch(url,{...init,credentials:"include",headers:{"Content-Type":"application/json",...(init.headers||{})}});
  const payload=response.status===204?null:await response.json().catch(()=>null);
  if(!response.ok)throw new Error(payload?.error||payload?.title||"درخواست انجام نشد.");
  return payload as T;
 }
 useEffect(()=>{loadSiteContent().then(setUi).catch(e=>setError(e instanceof Error?e.message:"دریافت منابع رابط کاربری ناموفق بود."));let alive=true;(async()=>{try{const me=await api<any>("/api/auth/me");if(!alive)return;const roles:string[]=me.roles||[];if(!roles.some(x=>x==="Administrator"||x==="SiteManager")){window.location.href="/";return;}setAuthorized(true);}catch{window.location.href="/login/";}finally{if(alive)setChecking(false);}})();return()=>{alive=false;};},[]);
 async function refresh(section:Section=active){
  setError("");
  try{
   if(section==="overview"){const [stats,ord]=await Promise.all([api("/api/admin/overview"),api("/api/admin/orders")]);setOverview(stats);setOrders(ord);}
   if(section==="orders")setOrders(await api("/api/admin/orders"));
   if(section==="customers")setCustomers(await api("/api/newcms/admin/customers"));
   if(section==="feedback")setFeedback(await api("/api/newcms/admin/feedback"));
   if(section==="surveys")setSurveys(await api("/api/admin/customer-surveys/"));
   if(section==="messages")setMessages(await api("/api/admin/contact-messages"));
  }catch(e){setError(e instanceof Error?e.message:"خطا در دریافت اطلاعات");}
 }
 useEffect(()=>{if(authorized)void refresh(active);},[authorized,active]);
 const sections=sectionDefinitions.map(item=>({...item,label:ui?.[item.resource]||item.fallback}));
  const statusLabels=Object.fromEntries(statuses.map(status=>[status,ui?.[statusResources[status]]||status])) as Record<string,string>;
  const title=sections.find(x=>x.id===active)?.label||ui?.managementTitle||"مدیریت";
 const stats=useMemo(()=>[
  {label:ui?.managementOrders||"سفارش‌ها",value:overview?.orders??"—",icon:"▤"},{label:ui?.managementCustomers||"مشتریان",value:overview?.customers??"—",icon:"♙"},
  {label:ui?.managementContent||"محصولات",value:overview?.products??"—",icon:"◈"},{label:ui?.managementOrders||"سفارش‌های باز",value:overview?.openOrders??"—",icon:"◷"}
 ],[overview,ui]);
 async function submit(url:string,method:string,body:any,success:string):Promise<boolean>{setBusy(true);setError("");setNotice("");try{await api(url,{method,body:JSON.stringify(body)});setNotice(success);await refresh(active);return true;}catch(e){setError(e instanceof Error?e.message:"ذخیره انجام نشد.");return false;}finally{setBusy(false);}}
 async function updateOrder(id:number):Promise<boolean>{return await submit("/api/admin/orders/"+id+"/status","PUT",{status:orderStatus[id]||"Submitted",publicMessage:orderNotes[id]||"",internalNote:"تغییر وضعیت از پنل NewCms"},"وضعیت سفارش ثبت شد.");}
 async function createSurvey(event:FormEvent<HTMLFormElement>){event.preventDefault();const questionType=surveyForm.metricType==="NPS"?"Nps":surveyForm.metricType==="CSAT"?"Csat":"Ces";const scaleMin=surveyForm.metricType==="NPS"?0:1;const scaleMax=surveyForm.metricType==="NPS"?10:surveyForm.metricType==="CSAT"?5:7;const saved=await submit("/api/admin/customer-surveys/","POST",{...surveyForm,description:surveyForm.description,startsUtc:null,endsUtc:null,questions:[{text:surveyForm.questionText,questionType,metricKey:surveyForm.metricType,options:[],scaleMin,scaleMax,sortOrder:0,isRequired:true},...(surveyForm.followUpPrompt.trim()?[{text:surveyForm.followUpPrompt,questionType:"Text",metricKey:null,options:[],scaleMin:1,scaleMax:5,sortOrder:1,isRequired:false}]:[])]},"نظرسنجی CRM ایجاد شد.");if(saved){setSurveyModalOpen(false);setSurveyForm({code:"",title:"",description:"",questionText:"",followUpPrompt:"",metricType:"NPS",triggerEvent:"AfterOrderDelivered",isPublished:false,allowMultipleResponses:false});}}
 async function updateMessage(id:string,status:string){await submit("/api/admin/contact-messages/"+id+"/status","PUT",{status},"وضعیت پیام به‌روزرسانی شد.");}
 async function logout(){try{await api("/api/auth/logout",{method:"POST"});}finally{window.location.href="/login/";}}
 if(checking)return <main className="auth-page"><section className="auth-card">در حال بررسی دسترسی مدیر...</section></main>;
 if(!authorized)return null;
 return <main className="admin-shell" dir={ui?.direction}>
  <aside className={"admin-sidebar "+(collapsed?"collapsed":"")}>
   <a href="/" className="admin-logo"><span className="brand-mark">N</span>{!collapsed&&<b>New<span>Cms</span></b>}</a>
   <div className="admin-profile"><div className="avatar">N</div>{!collapsed&&<div><b>{ui?.managementTitle||"مدیریت وب‌سایت"}</b><small>Administrator / SiteManager</small></div>}</div>
   <nav>{sections.map(item=><button key={item.id} type="button" aria-current={active===item.id?"page":undefined} aria-pressed={active===item.id} className={active===item.id?"current":""} onClick={()=>setActive(item.id)}><span>{item.icon}</span>{!collapsed&&item.label}</button>)}</nav>
   <a className="sidebar-back" href="/">↩ {!collapsed&&"بازگشت به وب‌سایت"}</a>
  </aside>
  <section className="admin-main">
   <header className="admin-topbar"><button type="button" className="icon-button" aria-label={collapsed?"گسترش منو":"جمع‌کردن منو"} aria-expanded={!collapsed} onClick={()=>setCollapsed(!collapsed)}>☰</button><div className="admin-breadcrumb">NewCms / <b>{title}</b></div><div className="admin-top-actions"><ThemeSelector/><button className="subtle-button" onClick={()=>refresh()}>↻ بروزرسانی</button><button className="icon-button" onClick={logout} title="خروج">⇥</button><div className="avatar small">N</div></div></header>
   <div className="admin-content">
    {notice&&<div className="admin-alert success" role="status">{notice}</div>}{error&&<div className="admin-alert error" role="alert">{error}</div>}
    {active==="content"&&<><ContentRecipesPanel/><DynamicContentManager/></>}
    {active==="communications"&&<CommunicationsPanel/>}
    {active==="overview"&&<><div className="stat-grid">{stats.map(s=><article className="stat-card" key={s.label}><div className="stat-top"><span>{s.icon}</span><small>{ui?.managementLiveData||"داده زنده"}</small></div><strong>{s.value}</strong><p>{s.label}</p></article>)}</div><section className="admin-panel"><div className="panel-heading"><div><h3>{ui?.managementLatestOrders||"آخرین سفارش‌ها"}</h3><p>{ui?.managementDatabaseInfo||"اطلاعات از پایگاه داده عملیاتی"}</p></div><button className="subtle-button" onClick={()=>setActive("orders")}>{ui?.managementViewAll||"مشاهده همه"} ←</button></div><OrdersTable orders={orders.slice(0,8)} orderStatus={orderStatus} setOrderStatus={setOrderStatus} orderNotes={orderNotes} setOrderNotes={setOrderNotes} updateOrder={updateOrder} statusLabels={statusLabels} culture={ui?.cultureTag} saveLabel={ui?.managementSave||"ذخیره"} emptyLabel={ui?.managementNoOrders||"سفارشی ثبت نشده است."}/></section></>}
    {active==="orders"&&<section className="admin-panel"><div className="panel-heading"><div><h3>سفارش‌های مشتریان</h3><p>تغییر وضعیت همراه با ثبت تاریخچه و یادداشت عمومی برای مشتری</p></div></div><OrdersTable orders={orders} orderStatus={orderStatus} setOrderStatus={setOrderStatus} orderNotes={orderNotes} setOrderNotes={setOrderNotes} updateOrder={updateOrder} statusLabels={statusLabels} culture={ui?.cultureTag||"fa-IR"} saveLabel={ui?.managementSave||"ذخیره"} emptyLabel={ui?.managementNoOrders||"سفارشی ثبت نشده است."}/></section>}
    {active==="customers"&&<section className="admin-panel"><div className="panel-heading"><div><h3>دفتر مشتریان</h3><p>اطلاعات پروفایل متصل به Orchard Core Identity</p></div></div><div className="table-wrap"><table><thead><tr><th>نام</th><th>ایمیل</th><th>موبایل</th><th>نشانی</th><th>عضویت</th></tr></thead><tbody>{customers.map(c=><tr key={c.id}><td>{c.displayName}</td><td>{c.email}</td><td>{c.phoneNumber}</td><td>{c.address||"—"}</td><td>{dateFa(c.createdUtc,ui?.cultureTag)}</td></tr>)}</tbody></table>{customers.length===0&&<EmptyState text="مشتری‌ای ثبت نشده است."/>}</div></section>}
    {active==="feedback"&&<section className="admin-panel"><div className="panel-heading"><div><h3>یادداشت‌های مشتریان (CRM)</h3><p>یادداشت‌ها و بازخوردهای متنی ثبت‌شده در پرونده مشتری</p></div></div><div className="feedback-list">{feedback.map(f=><article className="feedback-item" key={f.id}><div><b>{f.customer}</b><small>{f.email} · {f.phone||"بدون شماره"}</small></div><time>{dateFa(f.createdUtc,ui?.cultureTag)}</time><p>{f.comment}</p>{f.customerOrderId&&<small>مرتبط با سفارش #{f.customerOrderId}</small>}</article>)}{feedback.length===0&&<EmptyState text="هنوز توضیحی از مشتریان دریافت نشده است."/>}</div></section>}
    {active==="surveys"&&<><section className="admin-panel"><div className="panel-heading"><div><h3>{ui?.managementSurveyBuilder||"ساخت ابزار سنجش تجربه مشتری"}</h3><p>{ui?.managementSurveyBuilderDescription||""}</p></div><button type="button" className="btn btn-primary" onClick={()=>setSurveyModalOpen(true)}>＋ ایجاد نظرسنجی</button></div></section>
      {surveyModalOpen&&<div className="dynamic-editor-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)setSurveyModalOpen(false);}}><section className="dynamic-editor-modal" role="dialog" aria-modal="true" aria-labelledby="survey-editor-title"><div className="panel-heading"><div><h3 id="survey-editor-title">ایجاد نظرسنجی CRM</h3><p>تعریف شاخص و پرسش‌های نظرسنجی</p></div><button type="button" className="table-action" disabled={busy} onClick={()=>setSurveyModalOpen(false)}>بستن ×</button></div>
      <form className="admin-form-grid" onSubmit={createSurvey}><Field label="کد یکتا"><input required value={surveyForm.code} onChange={e=>setSurveyForm({...surveyForm,code:e.target.value})} placeholder="POST-ORDER-NPS-01"/></Field><Field label="عنوان در زبان فعال"><input required maxLength={250} value={surveyForm.title} onChange={e=>setSurveyForm({...surveyForm,title:e.target.value})}/></Field><Field label="توضیحات"><textarea maxLength={2000} value={surveyForm.description} onChange={e=>setSurveyForm({...surveyForm,description:e.target.value})}/></Field><Field label="متن پرسش شاخص"><input required maxLength={1000} value={surveyForm.questionText} onChange={e=>setSurveyForm({...surveyForm,questionText:e.target.value})}/></Field><Field label="پرسش تکمیلی اختیاری"><input maxLength={500} value={surveyForm.followUpPrompt} onChange={e=>setSurveyForm({...surveyForm,followUpPrompt:e.target.value})}/></Field><Field label="شاخص CRM"><select value={surveyForm.metricType} onChange={e=>setSurveyForm({...surveyForm,metricType:e.target.value})}><option value="NPS">NPS — وفاداری و توصیه</option><option value="CSAT">CSAT — رضایت مشتری</option><option value="CES">CES — سهولت تجربه</option></select></Field><Field label="رویداد فعال‌سازی"><select value={surveyForm.triggerEvent} onChange={e=>setSurveyForm({...surveyForm,triggerEvent:e.target.value})}><option value="AfterOrderDelivered">پس از تحویل سفارش</option><option value="Periodic">دوره‌ای</option><option value="Manual">ارسال دستی</option></select></Field><label className="check-field"><input type="checkbox" checked={surveyForm.isPublished} onChange={e=>setSurveyForm({...surveyForm,isPublished:e.target.checked})}/> انتشار برای مشتریان</label><label className="check-field"><input type="checkbox" checked={surveyForm.allowMultipleResponses} onChange={e=>setSurveyForm({...surveyForm,allowMultipleResponses:e.target.checked})}/> اجازه پاسخ مجدد</label><div className="form-actions"><button className="btn btn-primary" disabled={busy}>ایجاد نظرسنجی استاندارد + پرسش تکمیلی</button></div></form>
      </section></div>}<section className="admin-panel"><div className="panel-heading"><div><h3>{ui?.managementSurveyResults||"عملکرد نظرسنجی‌های مشتریان"}</h3><p>{ui?.managementSurveyResultsDescription||""}</p></div></div><div className="table-wrap"><table><thead><tr><th>نظرسنجی</th><th>نوع شاخص</th><th>رویداد CRM</th><th>پرسش‌ها</th><th>پاسخ‌ها</th><th>NPS</th><th>میانگین CSAT</th><th>میانگین CES</th><th>وضعیت</th></tr></thead><tbody>{surveys.map(s=><tr key={s.id}><td>{s.title}<small className="cell-sub">{s.code} · {s.culture}</small></td><td>{s.metricType}</td><td>{s.triggerEvent}</td><td>{s.questionCount}</td><td>{s.responseCount}</td><td>{s.npsScore==null?"—":s.npsScore.toFixed(1)}</td><td>{s.csatAverage==null?"—":s.csatAverage.toFixed(2)}</td><td>{s.cesAverage==null?"—":s.cesAverage.toFixed(2)}</td><td><span className={"status "+(s.isPublished?"green":"orange")}>{s.isPublished?"منتشرشده":"پیش‌نویس"}</span></td></tr>)}</tbody></table>{surveys.length===0&&<EmptyState text={ui?.managementNoSurveys||"هنوز ابزار سنجش تجربه مشتری ایجاد نشده است."}/>}</div></section></>}
    {active==="messages"&&<section className="admin-panel"><div className="panel-heading"><div><h3>پیام‌های ارتباط با ما</h3><p>پیام‌های دریافتی از فرم تماس</p></div><select value={messageFilter} onChange={e=>setMessageFilter(e.target.value)}><option value="Unread">خوانده‌نشده</option><option value="Read">خوانده‌شده</option><option value="Archived">بایگانی</option><option value="All">همه</option></select></div><div className="feedback-list">{messages.filter(m=>messageFilter==="All"||m.adminStatus===messageFilter).map(m=><article className="feedback-item" key={m.id}><div><b>{m.name} — {m.subject||"بدون موضوع"}</b><small>{m.email} · {m.phone}</small></div><time>{m.submittedUtc?dateFa(m.submittedUtc,ui?.cultureTag):""}</time><p>{m.message}</p><div className="form-actions"><button className="table-action" onClick={()=>updateMessage(m.id,"Read")}>علامت‌گذاری به‌عنوان خوانده‌شده</button><button className="table-action danger" onClick={()=>updateMessage(m.id,"Archived")}>بایگانی</button></div></article>)}{messages.length===0&&<EmptyState text="پیامی دریافت نشده است."/>}</div></section>}
   </div>
  </section>
 </main>;
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <label className="admin-field"><span>{label}</span>{children}</label>}
function EditorTitle({title,close}:{title:string;close:()=>void}){return <div className="panel-heading"><div><h3>{title}</h3><p>اطلاعات را وارد و ذخیره کنید.</p></div><button type="button" className="table-action" onClick={close}>بستن ×</button></div>}
function EmptyState({text}:{text:string}){return <div className="empty-state">{text}</div>}
function OrdersTable({orders,orderStatus,setOrderStatus,orderNotes,setOrderNotes,updateOrder,statusLabels,culture,saveLabel,emptyLabel}:{orders:any[];orderStatus:Record<number,string>;setOrderStatus:(v:Record<number,string>)=>void;orderNotes:Record<number,string>;setOrderNotes:(v:Record<number,string>)=>void;updateOrder:(id:number)=>Promise<boolean>;statusLabels:Record<string,string>;culture?:string;saveLabel:string;emptyLabel:string}){
 const [editingOrderId,setEditingOrderId]=useState<number|null>(null);
 const editingOrder=orders.find(order=>order.id===editingOrderId);
 return <div className="table-wrap"><table><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>تاریخ</th><th>اقلام</th><th>وضعیت فعلی</th><th>عملیات</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td className="order-id">{o.orderNumber}</td><td>{o.customer}</td><td>{dateFa(o.createdUtc,culture)}</td><td>{o.itemCount}</td><td><span className="status blue">{statusLabels[o.status]||o.status}</span></td><td><button type="button" className="table-action" onClick={()=>setEditingOrderId(o.id)}>ویرایش وضعیت</button></td></tr>)}</tbody></table>{orders.length===0&&<EmptyState text={emptyLabel}/>}
 {editingOrder&&<div className="dynamic-editor-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setEditingOrderId(null);}}><section className="dynamic-editor-modal" role="dialog" aria-modal="true" aria-labelledby="order-editor-title"><div className="panel-heading"><div><h3 id="order-editor-title">ویرایش سفارش {editingOrder.orderNumber}</h3><p>تغییر وضعیت و ثبت پیام برای مشتری</p></div><button type="button" className="table-action" onClick={()=>setEditingOrderId(null)}>بستن ×</button></div><div className="admin-form-grid"><Field label="وضعیت جدید"><select value={orderStatus[editingOrder.id]||editingOrder.status} onChange={event=>setOrderStatus({...orderStatus,[editingOrder.id]:event.target.value})}>{statuses.map(status=><option key={status} value={status}>{statusLabels[status]||status}</option>)}</select></Field><Field label="پیام برای مشتری"><input value={orderNotes[editingOrder.id]||""} onChange={event=>setOrderNotes({...orderNotes,[editingOrder.id]:event.target.value})} placeholder="توضیح کوتاه..."/></Field></div><div className="form-actions"><button type="button" className="btn btn-primary" onClick={async()=>{if(await updateOrder(editingOrder.id))setEditingOrderId(null);}}>{saveLabel}</button><button type="button" className="btn btn-quiet" onClick={()=>setEditingOrderId(null)}>انصراف</button></div></section></div>}
 </div>;
}
