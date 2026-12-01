"use client";

import { clsx } from "clsx";
import { Check, Copy } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import type { Registered, User } from "@/lib/api/types";
import s from "@/styles/sign.module.css";
import { ErrorLine, Field, Link, useGo } from "./ui";

/** Votes and "mine" marks depend on who is asking, so everything is read again. */
function useSignedIn() {
  const qc = useQueryClient();
  return (user: User) => {
    qc.setQueryData(["me"], user);
    qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "me" });
  };
}
const value = (f: HTMLFormElement, k: string) => String(new FormData(f).get(k) ?? "");

export function RecoveryCode({ code, next }: { code: string; next: () => void }) {
  const t = useTranslations("auth");
  const [copied, setCopied] = useState(false);
  return (
    <div className={s.form}>
      <h1 className={s.h1}>{t("codeTitle")}</h1>
      <p className={s.lead}>{t("codeText")}</p>
      <p className={s.code}>{code}</p>
      <div className={s.actions}>
        <button className={clsx(s.btn, s.btnLine)} onClick={() => navigator.clipboard?.writeText(code).then(() => setCopied(true), () => {})}>
          {copied ? <><Check size={20} aria-hidden /> {t("copied")}</> : <><Copy size={20} aria-hidden /> {t("copy")}</>}
        </button>
        <button className={clsx(s.btn, s.btnGo)} onClick={next}>{t("kept")}</button>
      </div>
    </div>
  );
}

function Username({ autoFocus }: { autoFocus?: boolean }) {
  const t = useTranslations("auth");
  return <Field label={t("username")}><input className={s.input} name="username" required minLength={3} maxLength={64} autoFocus={autoFocus} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" /></Field>;
}

export function JoinView() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const go = useGo();
  const signedIn = useSignedIn();
  const join = useMutation({ mutationFn: (body: unknown) => api<Registered>("/auth/register", { method: "POST", body }) });
  if (join.data) return <RecoveryCode code={join.data.recovery_code} next={() => { signedIn(join.data.user); go("/"); }} />;
  return (
    <form className={s.form} onSubmit={(e) => { e.preventDefault(); join.mutate({ username: value(e.currentTarget, "username").trim(), password: value(e.currentTarget, "password"), locale }); }}>
      <h1 className={s.h1}>{t("join")}</h1>
      <p className={s.lead}>{t("joinLead")}</p>
      <Username autoFocus />
      <Field label={t("password")} hint={t("passwordHint")}><input className={s.input} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></Field>
      <ErrorLine error={join.error} />
      <div className={s.actions}>
        <button className={clsx(s.btn, s.btnGo)} disabled={join.isPending}>{t("join")}</button>
        <Link className={s.link} href="/login">{t("haveAccount")}</Link>
      </div>
    </form>
  );
}

export function LoginView() {
  const t = useTranslations("auth");
  const go = useGo();
  const signedIn = useSignedIn();
  const login = useMutation({
    mutationFn: (body: unknown) => api<User>("/auth/login", { method: "POST", body }),
    onSuccess: (u) => { signedIn(u); go("/"); },
  });
  return (
    <form className={s.form} onSubmit={(e) => { e.preventDefault(); login.mutate({ username: value(e.currentTarget, "username").trim(), password: value(e.currentTarget, "password") }); }}>
      <h1 className={s.h1}>{t("login")}</h1>
      <Username autoFocus />
      <Field label={t("password")}><input className={s.input} name="password" type="password" required maxLength={128} autoComplete="current-password" /></Field>
      <ErrorLine error={login.error} />
      <div className={s.actions}>
        <button className={clsx(s.btn, s.btnGo)} disabled={login.isPending}>{t("login")}</button>
        <Link className={s.link} href="/recover">{t("forgot")}</Link>
        <Link className={s.link} href="/join">{t("noAccount")}</Link>
      </div>
    </form>
  );
}

export function RecoverView() {
  const t = useTranslations("auth");
  const go = useGo();
  const signedIn = useSignedIn();
  const recover = useMutation({ mutationFn: (body: unknown) => api<Registered>("/auth/recover", { method: "POST", body }) });
  const mail = useMutation({ mutationFn: (identifier: string) => api("/auth/forgot", { method: "POST", body: { identifier } }) });
  if (recover.data) return <RecoveryCode code={recover.data.recovery_code} next={() => { signedIn(recover.data.user); go("/"); }} />;
  return (
    <>
      <form
        className={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          recover.mutate({ username: value(f, "username").trim(), recovery_code: value(f, "code").trim(), new_password: value(f, "password") });
        }}
      >
        <h1 className={s.h1}>{t("recover")}</h1>
        <p className={s.lead}>{t("recoverLead")}</p>
        <Username />
        <Field label={t("code")}><input className={s.input} name="code" required maxLength={64} autoCapitalize="characters" autoCorrect="off" autoComplete="off" /></Field>
        <Field label={t("newPassword")} hint={t("passwordHint")}><input className={s.input} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></Field>
        <ErrorLine error={recover.error} />
        <div><button className={clsx(s.btn, s.btnGo)} disabled={recover.isPending}>{t("setPassword")}</button></div>
      </form>
      <form className={clsx(s.form, s.block)} onSubmit={(e) => { e.preventDefault(); mail.mutate(value(e.currentTarget, "identifier").trim()); }}>
        <h2 className={s.h2}>{t("byEmail")}</h2>
        {mail.isSuccess ? <p role="status">{t("emailSent")}</p> : (
          <>
            <Field label={t("identifier")}><input className={s.input} name="identifier" required maxLength={254} autoCapitalize="none" autoCorrect="off" /></Field>
            <ErrorLine error={mail.error} />
            <div><button className={clsx(s.btn, s.btnLine)} disabled={mail.isPending}>{t("byEmail")}</button></div>
          </>
        )}
      </form>
    </>
  );
}

export function ResetView() {
  const t = useTranslations("auth");
  const token = useSearchParams().get("token") ?? "";
  const go = useGo();
  const signedIn = useSignedIn();
  const reset = useMutation({
    mutationFn: (new_password: string) => api<User>("/auth/reset", { method: "POST", body: { token, new_password } }),
    onSuccess: (u) => { signedIn(u); go("/"); },
  });
  return (
    <form className={s.form} onSubmit={(e) => { e.preventDefault(); reset.mutate(value(e.currentTarget, "password")); }}>
      <h1 className={s.h1}>{t("recover")}</h1>
      <p className={s.lead}>{t("resetLead")}</p>
      <Field label={t("newPassword")} hint={t("passwordHint")}><input className={s.input} name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" /></Field>
      <ErrorLine error={reset.error} />
      <div><button className={clsx(s.btn, s.btnGo)} disabled={reset.isPending || !token}>{t("setPassword")}</button></div>
    </form>
  );
}

export function VerifyView() {
  const t = useTranslations();
  const token = useSearchParams().get("token") ?? "";
  const qc = useQueryClient();
  const verify = useMutation({
    mutationFn: () => api("/auth/email/verify", { method: "POST", body: { token } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });
  const { mutate } = verify;
  useEffect(() => { if (token) mutate(); }, [token, mutate]);
  return (
    <div className={s.quiet} role="status">
      {verify.isSuccess ? <p>{t("auth.verified")}</p> : verify.isError ? <ErrorLine error={verify.error} /> : <p>{t("common.loading")}</p>}
      <Link className={clsx(s.btn, s.btnLine)} href="/me">{t("nav.me")}</Link>
    </div>
  );
}
