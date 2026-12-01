"use client";

import { clsx } from "clsx";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import { ago, clock, dayMonth, phoneText } from "@/lib/format";
import { useBlocked, useMe, useMyInstructor, useMyListings, useNotices, useWaiting } from "@/lib/api/queries";
import type { Complaint, Notice, Notices, Registered, User } from "@/lib/api/types";
import { useFlip } from "@/lib/motion";
import s from "@/styles/sign.module.css";
import { photoForm } from "@/lib/photo";
import { RecoveryCode } from "./auth";
import { Face } from "./learn";
import { Hang } from "./sale";
import { TelegramCard } from "./telegram";
import { Back, ErrorLine, Failed, Field, Link, Loading, NeedAccount, PhotoInput, SureButton, useGo, useMember } from "./ui";
import { RequestRow } from "./waiting";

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
      <Notifications />
      <TelegramCard id={me.id} />
      <Profile me={me} />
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

/** News is seen once the page is open and stays marked for this visit. Requests stay until answered. */
function Notifications() {
  const t = useTranslations("notice");
  const qc = useQueryClient();
  const { data } = useNotices(true);
  const [fresh, setFresh] = useState<number[]>([]);
  const box = useFlip<HTMLDivElement>();
  const { mutate: read } = useMutation({
    mutationFn: () => api<Notices>("/notifications/read", { method: "POST" }),
    onSuccess: (n) => qc.setQueryData(["notices"], n),
  });
  const unread = data?.items.filter((n) => !n.read).map((n) => n.id).join(",");
  useEffect(() => {
    if (!unread) return;
    const timer = setTimeout(() => {
      setFresh((f) => [...f, ...unread.split(",").map(Number)]);
      read();
    }, 1200);
    return () => clearTimeout(timer);
  }, [unread, read]);
  const [all, setAll] = useState(false);
  if (!data?.items.length && !data?.requests.length) return null;
  return (
    <section className={s.block}>
      <div className={s.blockHead}><h2 className={s.h2}>{t("title")}</h2></div>
      <div ref={box} className={s.stack}>
        {data.requests.map((r) => <RequestRow key={`${r.trip_id}-${r.user_id}`} r={r} />)}
        {data.items.slice(0, all ? 30 : 4).map((n) => <NoticeRow key={n.id} n={n} isNew={!n.read || fresh.includes(n.id)} />)}
      </div>
      {!all && data.items.length > 4 && <button className={s.link} onClick={() => setAll(true)}>{t("more")}</button>}
    </section>
  );
}

function NoticeRow({ n, isNew }: { n: Notice; isNew: boolean }) {
  const t = useTranslations("notice");
  const locale = useLocale();
  const className = clsx(s.notice, isNew && s.noticeNew);
  const body = <><b>{t(n.kind, { actor: n.actor })}</b><small>{dayMonth(n.starts_at, locale)} {clock(n.starts_at)}, {n.meeting_point}. {ago(n.created_at, locale)}</small></>;
  return n.open ? <Link className={className} href={`/trips/${n.trip_id}`}>{body}</Link> : <div className={className}>{body}</div>;
}

const years = (v: string) => (v.trim() === "" ? null : Number(v));

function Profile({ me }: { me: User }) {
  const t = useTranslations();
  const qc = useQueryClient();
  const { fail } = useMember();
  const [phone, setPhone] = useState(phoneText(me.phone ?? ""));
  const [telegram, setTelegram] = useState(me.telegram ?? "");
  const [ski, setSki] = useState(String(me.ski_years ?? ""));
  const [board, setBoard] = useState(String(me.snowboard_years ?? ""));
  const [hobbies, setHobbies] = useState(me.hobbies ?? "");
  const keep = (user: User) => qc.setQueryData(["me"], user);
  const save = useMutation({
    mutationFn: () => api<User>("/auth/profile", { method: "PUT", body: { phone, telegram, ski_years: years(ski), snowboard_years: years(board), hobbies } }),
    onSuccess: (user) => {
      keep(user);
      setPhone(phoneText(user.phone ?? ""));
      setTelegram(user.telegram ?? "");
      setHobbies(user.hobbies ?? "");
    },
  });
  const photo = useMutation({ mutationFn: async (f: File) => api<User>("/auth/photo", { method: "POST", body: await photoForm(f, 1024) }), onSuccess: keep, onError: fail });
  const remove = useMutation({ mutationFn: () => api<User>("/auth/photo", { method: "DELETE" }), onSuccess: keep, onError: fail });
  return (
    <section className={clsx(s.card, s.block)}>
      <div className={s.meFace}>
        <div className={s.faceBox}><Face i={{ id: me.id, photo: me.photo, name: t("me.photoAlt") }} /></div>
        <div className={s.stack}>
          <PhotoInput label={t(me.photo ? "me.photoChange" : "me.photoAdd")} busy={photo.isPending} onFiles={([f]) => photo.mutate(f)} />
          {me.photo && <div><SureButton className={s.link} onSure={() => remove.mutate()}>{t("me.photoRemove")}</SureButton></div>}
        </div>
      </div>
      <form className={s.form} onChange={() => save.reset()} onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <Field label={t("sell.phone")}><input className={s.input} type="tel" maxLength={30} autoComplete="tel" placeholder="+998 90 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        <Field label="Telegram"><input className={s.input} maxLength={60} autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="username" value={telegram} onChange={(e) => setTelegram(e.target.value)} /></Field>
        <fieldset className={s.group}>
          <legend>{t("me.experience")}</legend>
          <div className={s.two}>
            <Field label={t("me.ski")}><input className={s.input} type="number" inputMode="numeric" min={0} max={80} value={ski} onChange={(e) => setSki(e.target.value)} /></Field>
            <Field label={t("me.snowboard")}><input className={s.input} type="number" inputMode="numeric" min={0} max={80} value={board} onChange={(e) => setBoard(e.target.value)} /></Field>
          </div>
        </fieldset>
        <Field label={t("me.hobbies")}><input className={s.input} maxLength={200} placeholder={t("me.hobbiesHint")} value={hobbies} onChange={(e) => setHobbies(e.target.value)} /></Field>
        <ErrorLine error={save.error} />
        {save.isSuccess && <p className={s.meta} role="status"><Check size={18} aria-hidden /> {t("me.saved")}</p>}
        <div><button className={s.btn} disabled={save.isPending}>{t(save.isPending ? "common.saving" : "common.save")}</button></div>
        <p className={s.meta}>{t("me.contactNote")}</p>
      </form>
    </section>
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
