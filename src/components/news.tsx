"use client";

import { clsx } from "clsx";
import { Check, Phone, Plus, Video } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import { useComplaints, useComplaintVote, useConfirmAlert, useMeetupAction, useMeetups, useNews } from "@/lib/api/queries";
import type { Alert, Meetup, MeetupKind } from "@/lib/api/types";
import { ago, clock, dayMonth, som, tashkentIso, weekday } from "@/lib/format";
import s from "@/styles/sign.module.css";
import { Pictogram, Poles, TrailBoard } from "./signs";
import { Complain, ErrorLine, Failed, Field, Link, Loading, NeedAccount, PriceInput, Share, SureButton, useMember } from "./ui";

export const RESORT = { phone: "+998712002290", phoneText: "+998 71 200-22-90", cams: "https://www.amirsoy.com/en/webcams.html", riders: "08:00–16:00" };

export function NewsView() {
  const t = useTranslations("news");
  const news = useNews();
  const locale = useLocale();
  return (
    <div className={s.withSide}>
      <div>
        <div className={s.head}>
          <h1 className={s.h1}>{t("title")}</h1>
          <div className={s.actions}>
            <a className={s.link} href={`tel:${RESORT.phone}`}><Phone size={18} aria-hidden /> {RESORT.phoneText}</a>
            <a className={s.link} href={RESORT.cams} rel="noopener"><Video size={20} aria-hidden /> {t("cams")}</a>
          </div>
        </div>
        <section className={s.alerts} aria-live="polite">
          {news.isPending && <Loading count={1} />}
          {news.isError && !news.data && <Failed error={news.error} retry={() => news.refetch()} />}
          {news.data?.alerts.map((a) => <AlertPlate key={a.id} alert={a} />)}
          {news.data?.alerts.length === 0 && (
            <div className={s.quiet}>
              <h2 className={s.h3}>{t("quiet")}</h2>
              <p>{t("quietText")}</p>
              <div className={s.actions}>
                <a className={s.btn} href={`tel:${RESORT.phone}`}><Phone size={20} aria-hidden /> {RESORT.phoneText}</a>
                <span className={s.meta}>{t("hours", { riders: RESORT.riders })}</span>
              </div>
            </div>
          )}
        </section>
        <Trips />
        <section className={s.block}>
          <div className={s.blockHead}><h2 className={s.h2}>{t("news")}</h2></div>
          {news.data?.articles.length === 0 && <p className={s.lead} style={{ marginTop: 0 }}>{t("noNews")} <Link className={s.inline} href="/send">{t("noLogin")}</Link></p>}
          {!!news.data?.articles.length && (
            <div className={s.rows}>
              {news.data.articles.map((a) => (
                <Link key={a.id} href={`/articles/${a.id}`} className={s.row}>
                  <span className={s.date}>{dayMonth(a.published_at ?? a.created_at, locale)}</span>
                  <div><h3>{a.title}</h3><p>{a.summary}</p></div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
      <Side />
    </div>
  );
}

export function Side() {
  const t = useTranslations("learn");
  return (
    <aside className={s.side}>
      <Questions />
      <section>
        <div className={s.blockHead}><h2 className={s.h2}>{t("trails")}</h2></div>
        <TrailBoard />
      </section>
    </aside>
  );
}

function AlertPlate({ alert: a }: { alert: Alert }) {
  const t = useTranslations();
  const locale = useLocale();
  const confirm = useConfirmAlert();
  const { member, fail } = useMember();
  const sure = a.status === "confirmed";
  const label = sure ? t("alert.confirmed", { n: a.confirmations }) : t("alert.unconfirmed", { n: a.confirmations, needed: a.needed });
  return (
    <article className={s.alert} id={`alert-${a.id}`}>
      <Pictogram severity={a.severity} />
      <div className={s.alertBody}>
        <h2 className={s.h3}>{a.title}</h2>
        {a.text.trim() !== a.title.trim() && <p>{a.text}</p>}
        <p className={s.meta}>
          <span>{a.author ?? t("alert.rider")}, {ago(a.created_at, locale)}</span>
          {a.expires_at && <span>{t("alert.until", { time: `${dayMonth(a.expires_at, locale)} ${clock(a.expires_at)}` })}</span>}
        </p>
      </div>
      <div className={s.alertVote}>
        <Poles count={a.confirmations} needed={a.needed} label={label} />
        <button
          className={clsx(s.btn, a.confirmed_by_me && s.btnOn)}
          aria-pressed={a.confirmed_by_me}
          disabled={confirm.isPending || a.confirmed_by_me}
          onClick={member(() => confirm.mutate(a.id, { onError: fail }))}
          style={a.confirmed_by_me ? { background: "var(--green)", borderColor: "var(--green)" } : undefined}
        >
          {a.confirmed_by_me ? <><Check size={20} aria-hidden /> {t("alert.mine")}</> : t("alert.confirm")}
        </button>
        <span className={s.count}>{label}</span>
      </div>
      <div className={s.alertMore}>
        <Share title={a.title} path={`/#alert-${a.id}`} />
        <Complain type="alert" id={a.id} />
      </div>
    </article>
  );
}

/** One person complained; everybody is asked. */
export function Questions() {
  const t = useTranslations("ask5");
  const { data } = useComplaints();
  const vote = useComplaintVote();
  const { member, fail } = useMember();
  if (!data?.length) return null;
  return (
    <section>
      <div className={s.blockHead}><h2 className={s.h2}>{t("title")}</h2></div>
      <div className={s.stack}>
        {data.slice(0, 5).map((c) => (
          <div key={c.id} className={s.card}>
            <p>{t("text", { title: c.target_title, reason: c.reason })}</p>
            <p className={s.count}>{t("count", { n: c.supporters, needed: c.needed })}</p>
            {c.my_vote !== null ? <p className={s.meta}><Check size={18} aria-hidden /> {t("thanks")}</p> : (
              <div className={s.actions}>
                <button className={clsx(s.btn, s.btnBad)} disabled={vote.isPending} onClick={member(() => vote.mutate({ id: c.id, support: true }, { onError: fail }))}>{t("yes")}</button>
                <button className={clsx(s.btn, s.btnLine)} disabled={vote.isPending} onClick={member(() => vote.mutate({ id: c.id, support: false }, { onError: fail }))}>{t("no")}</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Trips() {
  const t = useTranslations("trip");
  const trips = useMeetups();
  const [adding, setAdding] = useState(false);
  return (
    <section className={s.block}>
      <div className={s.blockHead}>
        <h2 className={s.h2}>{t("title")}</h2>
        {!adding && <button className={clsx(s.btn, s.btnLine)} onClick={() => setAdding(true)}><Plus size={20} aria-hidden /> {t("add")}</button>}
      </div>
      {adding && <NewTrip close={() => setAdding(false)} />}
      {trips.data?.length === 0 && !adding && <p className={s.lead} style={{ marginTop: 0 }}>{t("empty")}</p>}
      <div className={s.rides}>{trips.data?.map((m) => <Trip key={m.id} trip={m} />)}</div>
    </section>
  );
}

function Trip({ trip: m }: { trip: Meetup }) {
  const t = useTranslations("trip");
  const c = useTranslations("common");
  const locale = useLocale();
  const act = useMeetupAction();
  const { member, fail } = useMember();
  const [open, setOpen] = useState(false);
  const full = m.seats_left <= 0 && !m.joined;
  return (
    <article className={s.ride}>
      <span className={s.rideWhen}>{weekday(m.starts_at, locale)} {clock(m.starts_at)}</span>
      <span className={s.ridePrice}>{m.share_uzs > 0 && `${som(m.share_uzs)} ${c("som")}`}</span>
      <button className={s.rideFrom} style={{ textAlign: "left" }} aria-expanded={open} onClick={() => setOpen(!open)}>
        {m.meeting_point || m.title}
        <small>{dayMonth(m.starts_at, locale)}, {t(`kind.${m.kind}`)}, {t("free", { n: Math.max(0, m.seats_left) })}</small>
      </button>
      {m.mine ? (
        <SureButton className={clsx(s.btn, s.btnLine)} onSure={() => act.mutate({ id: m.id, action: "delete" }, { onError: fail })}>{t("remove")}</SureButton>
      ) : (
        <button
          className={clsx(s.btn, s.btnLine, m.joined && s.btnOn)}
          aria-pressed={m.joined}
          disabled={full || act.isPending}
          onClick={member(() => act.mutate({ id: m.id, action: m.joined ? "leave" : "join" }, { onError: fail }))}
        >
          {m.joined ? t("joined") : full ? t("full") : t("join")}
        </button>
      )}
      {open && (
        <div className={clsx(s.rideMore, s.stack)}>
          <p><b>{m.title}</b>{m.text && `. ${m.text}`}</p>
          <p className={s.meta}>{m.host}{m.guests.length > 0 && ` + ${m.guests.join(", ")}`}</p>
          <div className={s.actions}>
            {m.telegram && <a className={s.link} href={`https://t.me/${m.telegram}`} rel="noopener">{t("hostTelegram", { host: m.host })}</a>}
            {m.joined && <button className={s.link} onClick={() => act.mutate({ id: m.id, action: "leave" }, { onError: fail })}>{t("leave")}</button>}
            {!m.mine && <Complain type="meetup" id={m.id} />}
          </div>
        </div>
      )}
    </article>
  );
}

const KINDS: MeetupKind[] = ["ride", "ride_together", "group_lesson", "event"];

function NewTrip({ close }: { close: () => void }) {
  const t = useTranslations("trip");
  const c = useTranslations("common");
  const { me } = useMember();
  const qc = useQueryClient();
  const [kind, setKind] = useState<MeetupKind>("ride");
  const [share, setShare] = useState(0);
  const save = useMutation({
    mutationFn: (body: unknown) => api<Meetup>("/meetups", { method: "POST", body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["meetups"] });
      close();
    },
  });
  if (!me) return <NeedAccount text={c("loginToVote")} />;
  return (
    <form
      className={clsx(s.form, s.card)}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        save.mutate({
          kind, title: f.get("title"), starts_at: tashkentIso(String(f.get("when"))), meeting_point: f.get("where"),
          seats: Number(f.get("seats")), share_uzs: share, telegram: f.get("telegram") || null, text: f.get("text"),
        });
      }}
    >
      <Field label={t("kindLabel")}>
        <select className={s.input} value={kind} onChange={(e) => setKind(e.target.value as MeetupKind)}>
          {KINDS.map((k) => <option key={k} value={k}>{t(`kind.${k}`)}</option>)}
        </select>
      </Field>
      <Field label={t("name")}><input className={s.input} name="title" required minLength={3} maxLength={100} placeholder={t("nameHint")} /></Field>
      <div className={s.two}>
        <Field label={t("when")}><input className={s.input} name="when" type="datetime-local" required /></Field>
        <Field label={t("seats")}><input className={s.input} name="seats" type="number" inputMode="numeric" min={1} max={60} defaultValue={3} required /></Field>
      </div>
      <Field label={t("where")}><input className={s.input} name="where" required maxLength={120} /></Field>
      <div className={s.two}>
        <Field label={<>{t("share")}, {c("som")}</>}><PriceInput value={share} onChange={setShare} placeholder="0" /></Field>
        <Field label={t("telegram")}><input className={s.input} name="telegram" autoCapitalize="none" autoCorrect="off" placeholder="username" /></Field>
      </div>
      <Field label={<>{t("text")} ({c("optional")})</>}><textarea className={s.input} name="text" maxLength={1500} /></Field>
      <ErrorLine error={save.error} />
      <div className={s.actions}>
        <button className={clsx(s.btn, s.btnGo)} disabled={save.isPending}>{t("publish")}</button>
        <button type="button" className={s.link} onClick={close}>{c("cancel")}</button>
      </div>
    </form>
  );
}
