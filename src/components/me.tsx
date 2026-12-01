"use client";

import { clsx } from "clsx";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import { useBlocked, useMe, useMyInstructor, useMyListings, useWaiting } from "@/lib/api/queries";
import type { Complaint, Registered, User } from "@/lib/api/types";
import s from "@/styles/sign.module.css";
import { RecoveryCode } from "./auth";
import { Hang } from "./sale";
import { Back, ErrorLine, Failed, Field, Link, Loading, NeedAccount, SureButton, useGo, useMember } from "./ui";

export function MeView() {
  const t = useTranslations();
  const go = useGo();
  const qc = useQueryClient();
  const { data: me, isPending } = useMe();
  const listings = useMyListings(!!me);
  const teach = useMyInstructor(!!me);
  const [code, setCode] = useState<string | null>(null);
  const logout = useMutation({
    mutationFn: () => api("/auth/logout", { method: "POST" }),
    onSuccess: () => {
      qc.clear();
      qc.setQueryData(["me"], null);
      go("/");
    },
  });
  if (isPending) return <Loading />;
  if (!me) return <><h1 className={s.h1}>{t("me.title")}</h1><div className={s.block}><NeedAccount text={t("me.signIn")} /></div></>;
  if (code) return <RecoveryCode code={code} next={() => setCode(null)} />;
  return (
    <>
      <h1 className={s.h1}>{me.username}</h1>
      <div className={s.actions} style={{ marginTop: "0.75rem" }}>
        {me.role === "admin" && <Link className={s.btn} href="/owner">{t("me.owner")}</Link>}
        <button className={clsx(s.btn, s.btnLine)} disabled={logout.isPending} onClick={() => logout.mutate()}>{t("auth.logout")}</button>
      </div>
      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("me.listings")}</h2><Link className={s.link} href="/sale/new">{t("sale.add")}</Link></div>
        {listings.isError && <Failed error={listings.error} retry={() => listings.refetch()} />}
        {listings.data?.length === 0 && <p>{t("me.noListings")}</p>}
        {!!listings.data?.length && <div className={s.rack}>{listings.data.map((l) => <Hang key={l.id} listing={l} />)}</div>}
      </section>
      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("me.teach")}</h2></div>
        {teach.data ? (
          <div className={s.actions}>
            <Link className={clsx(s.btn, s.btnLine)} href={`/learn/instructors/${teach.data.id}`}>{t("teach.view")}</Link>
            <Link className={s.link} href="/teach">{t("common.edit")}</Link>
          </div>
        ) : (
          <div className={s.actions}><p>{t("me.teachNone")}</p><Link className={s.link} href="/teach">{t("learn.beInstructor")}</Link></div>
        )}
      </section>
      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("me.account")}</h2></div>
        <div className={s.stack}><Email me={me} /><NewCode onCode={setCode} /></div>
      </section>
    </>
  );
}

function Email({ me }: { me: User }) {
  const t = useTranslations();
  const save = useMutation({ mutationFn: (body: unknown) => api<User>("/auth/email", { method: "POST", body }) });
  if (me.email_verified) return <p>{t("me.hasEmail")}</p>;
  return (
    <details className={s.step}>
      <summary>{t("me.emailAdd")}</summary>
      <form
        className={s.form}
        style={{ padding: "0 1rem 1rem" }}
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <p style={{ padding: 0 }}>{me.has_email ? t("me.pendingEmail") : t("me.emailText")}</p>
        <Field label={t("me.email")}><input className={s.input} name="email" type="email" required autoComplete="email" /></Field>
        <Field label={t("auth.password")}><input className={s.input} name="password" type="password" required autoComplete="current-password" /></Field>
        <ErrorLine error={save.error} />
        {save.isSuccess ? <p role="status" style={{ padding: 0 }}>{t("me.emailSent")}</p> : <div><button className={s.btn} disabled={save.isPending}>{t("common.save")}</button></div>}
      </form>
    </details>
  );
}

function NewCode({ onCode }: { onCode: (c: string) => void }) {
  const t = useTranslations();
  const make = useMutation({
    mutationFn: (password: string) => api<Registered>("/auth/recovery-code", { method: "POST", body: { password } }),
    onSuccess: (r) => onCode(r.recovery_code),
  });
  return (
    <details className={s.step}>
      <summary>{t("me.newCode")}</summary>
      <form className={s.form} style={{ padding: "0 1rem 1rem" }} onSubmit={(e) => { e.preventDefault(); make.mutate(String(new FormData(e.currentTarget).get("password"))); }}>
        <p style={{ padding: 0 }}>{t("me.newCodeText")}</p>
        <Field label={t("auth.password")}><input className={s.input} name="password" type="password" required autoComplete="current-password" /></Field>
        <ErrorLine error={make.error} />
        <div><button className={s.btn} disabled={make.isPending}>{t("me.newCode")}</button></div>
      </form>
    </details>
  );
}

export function OwnerView() {
  const t = useTranslations("owner");
  const { data: me, isPending } = useMe();
  const admin = me?.role === "admin";
  const blocked = useBlocked(admin);
  const waiting = useWaiting(admin);
  const qc = useQueryClient();
  const { fail } = useMember();
  const decide = useMutation({
    mutationFn: ({ id, decision }: { id: number; decision: "restore" | "delete" }) => api<Complaint>(`/admin/blocked/${id}/${decision}`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries(),
    onError: fail,
  });
  if (isPending) return <Loading />;
  if (!admin) return <p className={s.lead}>{t("only")}</p>;
  return (
    <>
      <Back href="/me" />
      <h1 className={s.h1}>{t("title")}</h1>
      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("blocked")}</h2></div>
        {blocked.isError && <Failed error={blocked.error} retry={() => blocked.refetch()} />}
        {blocked.data?.length === 0 && <p>{t("none")}</p>}
        <div className={s.stack}>
          {blocked.data?.map((c) => (
            <div key={c.id} className={s.card}>
              <h3 className={s.h3}>{c.target_title}</h3>
              <p>{c.reason}</p>
              <p className={s.meta}>{c.target_type} {c.target_id}. {t("supporters", { n: c.supporters, m: c.opponents })}</p>
              <div className={s.actions}>
                <button className={clsx(s.btn, s.btnLine)} disabled={decide.isPending} onClick={() => decide.mutate({ id: c.id, decision: "restore" })}>{t("restore")}</button>
                <SureButton onSure={() => decide.mutate({ id: c.id, decision: "delete" })}>{t("delete")}</SureButton>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className={s.block}>
        <div className={s.blockHead}><h2 className={s.h2}>{t("waiting")}</h2></div>
        {waiting.data?.length === 0 && <p>{t("noWaiting")}</p>}
        <div className={s.stack}>
          {waiting.data?.map((w) => <div key={`${w.kind}${w.id}`} className={s.card}><p>{w.text}</p><p className={s.meta}>{w.kind} {w.id}. {t("attempts", { n: w.attempts })}</p></div>)}
        </div>
      </section>
    </>
  );
}
