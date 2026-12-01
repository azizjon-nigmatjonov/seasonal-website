"use client";

import { clsx } from "clsx";
import { Check, Phone, Video } from "lucide-react";
import { useLocale, useTranslations } from "use-intl";
import { useComplaints, useComplaintVote, useConfirmAlert, useNews } from "@/lib/api/queries";
import type { Alert } from "@/lib/api/types";
import { ago, clock, dayMonth } from "@/lib/format";
import s from "@/styles/sign.module.css";
import { Pictogram, Poles, TrailBoard } from "./signs";
import { NextTrips } from "./trips";
import { Complain, Failed, Link, Loading, Share, useMember } from "./ui";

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
        <NextTrips />
        <section className={s.block}>
          <div className={s.blockHead}><h2 className={s.h2}>{t("news")}</h2><Link className={s.link} href="/articles">{t("allArticles")}</Link></div>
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
