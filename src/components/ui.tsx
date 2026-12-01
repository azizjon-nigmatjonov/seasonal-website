"use client";

import { clsx } from "clsx";
import { Camera, Check, ChevronLeft, Minus, Phone, Plus, Send, Share2 } from "lucide-react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useId, useState } from "react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "use-intl";
import { ApiError, errorCode } from "@/lib/api/client";
import { useComplain, useContact, useMe } from "@/lib/api/queries";
import type { Target } from "@/lib/api/types";
import { phoneText } from "@/lib/format";
import { localePath } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages";
import s from "@/styles/sign.module.css";

export function Link({ href, ...props }: React.ComponentProps<typeof NextLink> & { href: string }) {
  const locale = useLocale();
  return <NextLink href={localePath(locale, href)} {...props} />;
}

export function useGo() {
  const router = useRouter();
  const locale = useLocale();
  return useCallback((href: string) => router.push(localePath(locale, href)), [router, locale]);
}

export function useErrorText() {
  const t = useTranslations("error");
  return useCallback(
    (e: unknown) => {
      const code = errorCode(e) as keyof Messages["error"];
      return t.has(code) ? t(code) : t("generic");
    },
    [t],
  );
}

/** For actions that need an account: guests are told why and where to go. */
export function useMember() {
  const { data: me } = useMe();
  const t = useTranslations();
  const go = useGo();
  const say = useErrorText();
  return {
    me,
    member: (act: () => void) => () => {
      if (me) return act();
      toast(t("common.loginToVote"), { action: { label: t("nav.join"), onClick: () => go("/join") } });
    },
    fail: (e: unknown) => toast.error(say(e)),
  };
}

export function Back({ href }: { href: string }) {
  const t = useTranslations("common");
  return <Link href={href} className={s.back}><ChevronLeft size={22} aria-hidden /> {t("back")}</Link>;
}

export function Loading({ count = 2 }: { count?: number }) {
  const t = useTranslations("common");
  return (
    <div className={s.stack} role="status">
      <span className={s.srOnly}>{t("loading")}</span>
      {Array.from({ length: count }, (_, i) => <div key={i} className={s.skeleton} aria-hidden="true" />)}
    </div>
  );
}

export function Failed({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useTranslations("common");
  const say = useErrorText();
  if (error instanceof ApiError && error.status === 404) return <p className={s.quiet}>{say(error)}</p>;
  return (
    <div className={s.quiet} role="alert">
      <p>{t("error")} {say(error)}</p>
      <button className={clsx(s.btn, s.btnLine)} onClick={retry}>{t("retry")}</button>
    </div>
  );
}

export function ErrorLine({ error }: { error: unknown }) {
  const say = useErrorText();
  return error ? <p className={s.err} role="alert">{say(error)}</p> : null;
}

export function Field({ label, hint, children }: { label: React.ReactNode; hint?: React.ReactNode; children: React.ReactNode }) {
  return <label className={s.field}><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

/** Digits with spaces while typing, so nobody loses a zero. */
export function PriceInput({ value, onChange, ...rest }: Omit<React.ComponentProps<"input">, "value" | "onChange"> & { value: number; onChange: (n: number) => void }) {
  return (
    <input
      {...rest}
      className={s.input}
      inputMode="numeric"
      autoComplete="off"
      value={value ? value.toLocaleString("ru").replace(/\s/g, " ") : ""}
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 10)))}
    />
  );
}

/** Two big buttons instead of a keyboard. */
export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const [roll, setRoll] = useState<"up" | "down">();
  const step = (by: 1 | -1) => {
    setRoll(by > 0 ? "up" : "down");
    onChange(value + by);
  };
  return (
    <div className={s.field} role="group" aria-label={label}>
      <span>{label}</span>
      <div className={s.stepper}>
        <button type="button" aria-label={`${label}: ${value - 1}`} disabled={value <= min} onClick={() => step(-1)}><Minus size={22} aria-hidden /></button>
        <output aria-live="polite"><span key={value} data-roll={roll}>{value}</span></output>
        <button type="button" aria-label={`${label}: ${value + 1}`} disabled={value >= max} onClick={() => step(1)}><Plus size={22} aria-hidden /></button>
      </div>
    </div>
  );
}

export function Share({ title, path, className }: { title: string; path: string; className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const share = async () => {
    const url = window.location.origin + localePath(locale, path);
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      toast.success(t("copied"));
    } catch {
      // Closing the share sheet is not an error.
    }
  };
  return <button type="button" className={className ?? s.link} onClick={share}><Share2 size={18} aria-hidden /> {t("share")}</button>;
}

/** The phone is asked for with a tap: numbers are not in the page for robots. */
export function ContactButton({ kind, id }: { kind: "listings" | "instructors"; id: number }) {
  const t = useTranslations("common");
  const contact = useContact(kind, id);
  const { fail } = useMember();
  const c = contact.data;
  if (!c)
    return (
      <button className={clsx(s.btn, s.btnGo)} disabled={contact.isPending} onClick={() => contact.mutate(undefined, { onError: fail })}>
        <Phone size={20} aria-hidden /> {t("showPhone")}
      </button>
    );
  return (
    <>
      {c.phone && <a className={clsx(s.btn, s.btnOn)} href={`tel:${c.phone}`}><Phone size={20} aria-hidden /> {phoneText(c.phone)}</a>}
      {c.telegram && <a className={clsx(s.btn, s.btnLine)} href={`https://t.me/${c.telegram}`} rel="noopener"><Send size={20} aria-hidden /> {t("telegram")}</a>}
    </>
  );
}

export function Complain({ type, id }: { type: Target; id: number }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const complain = useComplain();
  const { member, fail } = useMember();
  const field = useId();
  if (complain.isSuccess) return <p className={s.meta} role="status"><Check size={18} aria-hidden /> {t("ask5.sent")}</p>;
  if (!open) return <button type="button" className={s.link} onClick={member(() => setOpen(true))}>{t("common.complain")}</button>;
  return (
    <form
      className={s.form}
      style={{ width: "100%" }}
      onSubmit={(e) => {
        e.preventDefault();
        complain.mutate({ target_type: type, target_id: id, reason }, { onError: fail });
      }}
    >
      <label className={s.field} htmlFor={field}>{t("ask5.reason")}</label>
      <input id={field} className={s.input} autoFocus required minLength={5} maxLength={300} value={reason} placeholder={t("ask5.placeholder")} onChange={(e) => setReason(e.target.value)} />
      <div className={s.actions}>
        <button className={s.btn} disabled={complain.isPending}>{t("ask5.send")}</button>
        <button type="button" className={s.link} onClick={() => setOpen(false)}>{t("common.cancel")}</button>
      </div>
    </form>
  );
}

export function NeedAccount({ text }: { text: string }) {
  const t = useTranslations("auth");
  return (
    <div className={s.quiet}>
      <p>{text}</p>
      <div className={s.actions}>
        <Link className={clsx(s.btn, s.btnGo)} href="/join">{t("join")}</Link>
        <Link className={clsx(s.btn, s.btnLine)} href="/login">{t("login")}</Link>
      </div>
    </div>
  );
}

/** Asks once more in place, instead of a browser dialog. */
export function SureButton({ children, onSure, className }: { children: React.ReactNode; onSure: () => void; className?: string }) {
  const t = useTranslations("common");
  const [asked, setAsked] = useState(false);
  return (
    <button type="button" className={className ?? clsx(s.btn, s.btnBad)} onBlur={() => setAsked(false)} onClick={() => (asked ? onSure() : setAsked(true))}>
      {asked ? t("sure") : children}
    </button>
  );
}

/** A label that looks like a button: the browser's own file input can't be translated. */
export function PhotoInput({ label, busy, multiple, onFiles }: { label: string; busy: boolean; multiple?: boolean; onFiles: (files: File[]) => void }) {
  const t = useTranslations("common");
  return (
    <div>
      <label className={clsx(s.btn, s.btnLine, s.fileBtn)} aria-busy={busy}>
        <Camera size={20} aria-hidden /> {busy ? t("saving") : label}
        <input
          className={s.fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          disabled={busy}
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            e.target.value = ""; // the same photo can be picked again after an error
            if (files.length) onFiles(files);
          }}
        />
      </label>
    </div>
  );
}
