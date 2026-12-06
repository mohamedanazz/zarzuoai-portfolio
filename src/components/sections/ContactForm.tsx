"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  budgets,
  contactMethods,
  limits,
  normalise,
  projectTypes,
  summarise,
  validate,
  type Enquiry,
  type EnquiryErrors,
} from "@/lib/enquiry";
import { mailtoLink, whatsappLink } from "@/lib/site";
import { robotStore } from "@/lib/robot-store";
import { buttonClass } from "@/components/ui/Button";
import { Alert, Check, Mail, Spinner, WhatsApp } from "@/components/ui/Icons";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; code: string; enquiry: Enquiry };

const errorCopy: Record<string, string> = {
  not_configured: "Online delivery isn't switched on yet, so your message has not been sent. Please send it directly — your details are already filled in.",
  delivery_failed: "We couldn't deliver your message just now. Please send it directly instead — your details are already filled in.",
  rate_limited: "Too many attempts in a short time. Please send your message directly instead.",
  too_fast: "That was quicker than expected — please wait a moment and try again.",
  network: "We couldn't reach the server. Please check your connection, or send your message directly.",
};

const fieldBase =
  "mt-2 block w-full rounded-xl border bg-steel/60 px-4 py-3 text-[0.95rem] text-fg placeholder:text-fg-subtle/80 transition-colors focus:border-cyan/60 focus:bg-steel focus:outline-none aria-[invalid=true]:border-err/70";

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm text-fg">
        {label} {optional && <span className="text-fg-subtle">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-err">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const startedAt = useRef(Date.now());
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [method, setMethod] = useState<string>("Email");

  const describedBy = (k: keyof Enquiry) => (errors[k] ? `${k}-error` : undefined);

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());
    const enquiry = normalise(raw);
    const found = validate(enquiry);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...raw, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; errors?: EnquiryErrors };
      if (res.ok && data.ok) {
        setStatus({ kind: "success" });
        robotStore.setMood("wave");
        form.reset();
        setMethod("Email");
        return;
      }
      if (data.code === "invalid" && data.errors) {
        setErrors(data.errors);
        setStatus({ kind: "idle" });
        return;
      }
      setStatus({ kind: "error", code: data.code ?? "delivery_failed", enquiry });
    } catch {
      setStatus({ kind: "error", code: "network", enquiry });
    }
  }

  if (status.kind === "success") {
    return (
      <motion.div
        role="status"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex min-h-[420px] flex-col items-start justify-center rounded-[var(--radius-card)] border border-ok/30 bg-ok/[0.04] p-8 sm:p-10"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ok/15 text-ok">
          <Check />
        </span>
        <h3 className="mt-6 text-2xl font-semibold text-fg">Thank you — your enquiry has been sent.</h3>
        <p className="mt-3 max-w-md text-fg-muted">
          We read every message personally and will reply using your preferred contact method. If it is urgent, you can
          also book a call directly.
        </p>
        <button type="button" className={buttonClass("secondary", "md", "mt-8")} onClick={() => setStatus({ kind: "idle" })}>
          Send another enquiry
        </button>
      </motion.div>
    );
  }

  const submitting = status.kind === "submitting";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="card-surface p-6 sm:p-9" aria-describedby="form-note">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Name" error={errors.name}>
          <input id="name" name="name" autoComplete="name" maxLength={limits.name} className={fieldBase} aria-invalid={!!errors.name} aria-describedby={describedBy("name")} />
        </Field>
        <Field id="email" label="Business email" error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" maxLength={limits.email} className={fieldBase} aria-invalid={!!errors.email} aria-describedby={describedBy("email")} />
        </Field>
        <Field id="company" label="Company / organisation" optional error={errors.company}>
          <input id="company" name="company" autoComplete="organization" maxLength={limits.company} className={fieldBase} aria-invalid={!!errors.company} aria-describedby={describedBy("company")} />
        </Field>
        <Field id="projectType" label="Project type" error={errors.projectType}>
          <select id="projectType" name="projectType" defaultValue="" className={fieldBase} aria-invalid={!!errors.projectType} aria-describedby={describedBy("projectType")}>
            <option value="" disabled>Select…</option>
            {projectTypes.map((p) => <option key={p}>{p}</option>)}
          </select>
        </Field>
        <Field id="budget" label="Estimated budget" optional error={errors.budget}>
          <select id="budget" name="budget" defaultValue="" className={fieldBase} aria-invalid={!!errors.budget} aria-describedby={describedBy("budget")}>
            <option value="">Select…</option>
            {budgets.map((b) => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <fieldset>
          <legend className="text-sm text-fg">Preferred contact method</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {contactMethods.map((m) => (
              <label
                key={m}
                className="flex cursor-pointer items-center justify-center rounded-xl border border-line bg-steel/60 px-2 py-3 text-center text-sm text-fg-muted transition-colors has-[:checked]:border-cyan/60 has-[:checked]:text-fg has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cyan"
              >
                <input type="radio" name="contactMethod" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
                {m}
              </label>
            ))}
          </div>
        </fieldset>
        <AnimatePresence initial={false}>
          {method !== "Email" && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="sm:col-span-2">
              <Field id="phone" label={method === "WhatsApp" ? "WhatsApp number" : "Phone number"} optional={method !== "WhatsApp"} error={errors.phone}>
                <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={limits.phone} placeholder="+91 …" className={fieldBase} aria-invalid={!!errors.phone} aria-describedby={describedBy("phone")} />
              </Field>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="sm:col-span-2">
          <Field id="message" label="Project description" error={errors.message}>
            <textarea
              id="message"
              name="message"
              rows={5}
              maxLength={limits.message}
              placeholder="What would you like to automate or build? What tools do you use today?"
              className={`${fieldBase} resize-y`}
              aria-invalid={!!errors.message}
              aria-describedby={describedBy("message")}
            />
          </Field>
        </div>
      </div>

      {/* Honeypot — hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <AnimatePresence>
        {status.kind === "error" && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 rounded-2xl border border-warn/30 bg-warn/[0.05] p-5"
          >
            <p className="flex gap-2.5 text-sm text-fg">
              <Alert className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
              {errorCopy[status.code] ?? errorCopy.delivery_failed}
            </p>
            {status.code !== "too_fast" && (
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={whatsappLink(`Hello ZarzuoAI,\n\n${summarise(status.enquiry)}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("primary", "md")}
                >
                  <WhatsApp className="h-4 w-4" /> Send via WhatsApp
                </a>
                <a href={mailtoLink(`Project enquiry — ${status.enquiry.projectType}`, summarise(status.enquiry))} className={buttonClass("secondary", "md")}>
                  <Mail className="h-4 w-4" /> Send via email
                </a>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-7 flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p id="form-note" className="max-w-sm text-xs leading-relaxed text-fg-subtle">
          Your details are used only to reply to this enquiry. See our <a href="/privacy" className="underline underline-offset-2 hover:text-fg">privacy note</a>.
        </p>
        <button type="submit" disabled={submitting} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
          {submitting ? (
            <>
              <Spinner className="h-4 w-4" /> Sending…
            </>
          ) : (
            "Send enquiry"
          )}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{submitting ? "Sending your enquiry" : ""}</p>
    </form>
  );
}
