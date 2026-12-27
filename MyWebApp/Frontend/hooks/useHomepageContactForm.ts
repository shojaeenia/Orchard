import { useEffect, useState, type FormEvent } from "react";

type ContactValues = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};
type CaptchaChallenge = { token: string; question: string };
type ReadResource = (name: string, fallback?: string) => string;

const emptyContact: ContactValues = {
  name: "", email: "", phone: "", subject: "", message: ""
};

/** Owns the contact form, captcha lifecycle, submission and user feedback. */
export function useHomepageContactForm(read: ReadResource) {
  const [contact, setContact] = useState<ContactValues>(emptyContact);
  const [contactBusy, setContactBusy] = useState(false);
  const [contactCaptcha, setContactCaptcha] = useState<CaptchaChallenge>({ token: "", question: "" });
  const [contactCaptchaAnswer, setContactCaptchaAnswer] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/captcha", { cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(value => { if (active && value) setContactCaptcha(value); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  async function refreshContactCaptcha() {
    try {
      const response = await fetch("/api/captcha", { cache: "no-store" });
      if (response.ok) {
        setContactCaptcha(await response.json());
        setContactCaptchaAnswer("");
      }
    } catch {
      // Keep the current challenge visible when refresh is temporarily unavailable.
    }
  }

  async function sendContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contactCaptcha.token || !contactCaptchaAnswer.trim()) {
      setContactMessage(read("ordersCaptchaHint", "لطفاً پاسخ کپچا را وارد کنید."));
      return;
    }

    setContactBusy(true);
    setContactMessage("");
    try {
      const response = await fetch("/api/site/contact", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...contact,
          website: "",
          captchaToken: contactCaptcha.token,
          captchaAnswer: contactCaptchaAnswer
        })
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "ارسال پیام انجام نشد.");

      setContact(emptyContact);
      setContactMessage(read("MessageSent", "پیام شما با موفقیت ارسال شد."));
      await refreshContactCaptcha();
    } catch (error) {
      setContactMessage(error instanceof Error ? error.message : read("MessageError", "ارسال پیام انجام نشد."));
      await refreshContactCaptcha();
    } finally {
      setContactBusy(false);
    }
  }

  return {
    contact, setContact, contactBusy, contactCaptcha, contactCaptchaAnswer,
    setContactCaptchaAnswer, contactMessage, sendContact, refreshContactCaptcha
  };
}
