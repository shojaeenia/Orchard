import type { Dispatch, FormEvent, SetStateAction } from "react";
import type { CmsItem } from "../../lib/homepage-types";
import { field } from "../../lib/homepage-content";

export type ContactFormValues = { name: string; email: string; phone: string; subject: string; message: string };
export type ContactCaptchaState = { token: string; question: string };

type Props = {
  section: CmsItem;
  contact: ContactFormValues;
  setContact: Dispatch<SetStateAction<ContactFormValues>>;
  contactBusy: boolean;
  contactCaptcha: ContactCaptchaState;
  contactCaptchaAnswer: string;
  setContactCaptchaAnswer: (value: string) => void;
  contactMessage: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRefreshCaptcha: () => void;
  read: (name: string, fallback?: string) => string;
};

export default function HomepageContactSection({
  section, contact, setContact, contactBusy, contactCaptcha, contactCaptchaAnswer,
  setContactCaptchaAnswer, contactMessage, onSubmit, onRefreshCaptcha, read
}: Props) {
  const fields = section.fields || {};
  return (
    <section id="contact" className="section contact-section" key={section.id}>
      <div className="container contact-grid">
        <div>
          <span className="eyebrow">{field(fields.Title)}</span><h2>{field(fields.Title)}</h2><p>{field(fields.Description)}</p>
          <div className="contact-detail"><span>⌖</span><div><b>{read("AddressLabel")}</b><small>{field(fields.Address) || read("Address")}</small></div></div>
          <div className="contact-detail"><span>☎</span><div><b>{read("PhoneLabel")}</b><small>{field(fields.Phone) || read("Phone")}</small></div></div>
          <div className="contact-detail"><span>✉</span><div><b>{read("EmailLabel")}</b><small>{field(fields.Email) || read("Email")}</small></div></div>
        </div>
        <form className="contact-form" aria-label={read("ContactFormLabel", "فرم تماس")} onSubmit={onSubmit}>
          <div className="form-row">
            <input required autoComplete="name" aria-label={read("NamePlaceholder", "نام و نام خانوادگی")} placeholder={read("NamePlaceholder")} value={contact.name} onChange={event => setContact(current => ({ ...current, name: event.target.value }))}/>
            <input required type="email" autoComplete="email" aria-label={read("EmailPlaceholder", "ایمیل")} placeholder={read("EmailPlaceholder")} value={contact.email} onChange={event => setContact(current => ({ ...current, email: event.target.value }))}/>
          </div>
          <input type="tel" autoComplete="tel" aria-label={read("PhonePlaceholder", "شماره تماس")} placeholder={read("PhonePlaceholder")} value={contact.phone} onChange={event => setContact(current => ({ ...current, phone: event.target.value }))}/>
          <input aria-label={read("SubjectPlaceholder", "موضوع پیام")} placeholder={read("SubjectPlaceholder")} value={contact.subject} onChange={event => setContact(current => ({ ...current, subject: event.target.value }))}/>
          <textarea required rows={5} aria-label={read("MessagePlaceholder", "متن پیام")} placeholder={read("MessagePlaceholder")} value={contact.message} onChange={event => setContact(current => ({ ...current, message: event.target.value }))}/>
          <div className="captcha-row contact-captcha">
            <div><b>{contactCaptcha.question || read("ordersCaptchaHint", "برای ارسال پیام، پاسخ کپچا را وارد کنید.")}</b><small>{read("ordersCaptchaHint", "پاسخ پرسش امنیتی را وارد کنید.")}</small></div>
            <input inputMode="numeric" aria-label={read("ordersCaptchaAnswerPlaceholder", "پاسخ کپچا")} placeholder={read("ordersCaptchaAnswerPlaceholder", "پاسخ")} value={contactCaptchaAnswer} onChange={event => setContactCaptchaAnswer(event.target.value)}/>
            <button type="button" className="btn-quiet" onClick={onRefreshCaptcha}>{read("ordersCaptchaRefresh", "کپچای تازه")}</button>
          </div>
          <button className="btn btn-primary" type="submit" disabled={contactBusy || !contactCaptcha.token}>{contactBusy ? "..." : read("Send")} <span>←</span></button>
          {contactMessage && <small className="form-hint" role="status" aria-live="polite" aria-atomic="true">{contactMessage}</small>}
        </form>
      </div>
    </section>
  );
}
