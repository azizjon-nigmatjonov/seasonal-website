"use client";

import { clsx } from "clsx";
import { ExternalLink } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { useLocale, useTranslations } from "use-intl";
import { useArticle, useArticles, useComment, useComments, useDebates, useVote } from "@/lib/api/queries";
import type { Article, Category } from "@/lib/api/types";
import { ago, dayMonth, until } from "@/lib/format";
import s from "@/styles/sign.module.css";
import { Side } from "./news";
import { Back, Complain, ErrorLine, Failed, Link, Loading, Share, useMember } from "./ui";

const CATEGORIES: Category[] = ["news", "resort", "gear", "technique", "safety", "event", "history", "other"];

export function ArticlesView() {
  const t = useTranslations("articles");
  const c = useTranslations("common");
  const nav = useTranslations("nav");
  const locale = useLocale();
  const debates = useDebates();
  const [category, setCategory] = useState<Category | "">("");
  const [q, setQ] = useState("");
  const list = useArticles({ category, q: useDeferredValue(q.trim()), limit: 50 });
  const filtering = !!category || !!q.trim();
  return (
    <div className={s.withSide}>
      <div>
        <h1 className={s.h1}>{t("title")}</h1>
        <p className={s.lead}>{t("lead", { needed: debates.data?.[0]?.needed ?? 5 })}</p>
        <div className={s.forks}>
          {debates.isPending && <Loading count={1} />}
          {debates.isError && <Failed error={debates.error} retry={() => debates.refetch()} />}
          {debates.data?.map((d) => <Fork key={d.id} article={d} />)}
          {debates.data?.length === 0 && (
            <div className={s.quiet}><p>{t("noDebates")}</p><Link className={clsx(s.btn, s.btnLine)} href="/send">{nav("send")}</Link></div>
          )}
        </div>
        <section className={s.block}>
          <div className={s.blockHead}><h2 className={s.h2}>{t("approved")}</h2></div>
          <div className={s.stack}>
            <input className={s.input} type="search" enterKeyHint="search" aria-label={t("search")} placeholder={t("search")} value={q} maxLength={100} onChange={(e) => setQ(e.target.value)} />
            <div className={s.chips} role="group" aria-label={t("approved")}>
              <button className={s.chip} aria-pressed={!category} onClick={() => setCategory("")}>{c("all")}</button>
              {CATEGORIES.map((k) => <button key={k} className={s.chip} aria-pressed={category === k} onClick={() => setCategory(k)}>{t(`category.${k}`)}</button>)}
            </div>
            {list.isError && !list.data && <Failed error={list.error} retry={() => list.refetch()} />}
            {list.data?.items.length === 0 && <p>{filtering ? t("empty") : t("noArticles")}</p>}
            {!!list.data?.items.length && (
              <div className={s.rows}>
                {list.data.items.map((a) => (
                  <Link key={a.id} href={`/articles/${a.id}`} className={s.row}>
                    <span className={s.date}>{dayMonth(a.published_at ?? a.created_at, locale)}</span>
                    <div><h3>{a.title}</h3><p>{a.summary}</p></div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
      <Side />
    </div>
  );
}

function Fork({ article: a }: { article: Article }) {
  const t = useTranslations();
  return (
    <article className={clsx(s.card, s.fork)}>
      <div className={s.stack}>
        <h2 className={s.h3}><Link href={`/articles/${a.id}`}>{a.title}</Link></h2>
        <p>{a.summary}</p>
        <DebateMeta article={a} />
        {a.agent_notes.length > 0 && <p className={s.meta}>{t("articles.agentNoted", { notes: a.agent_notes.join("; ") })}</p>}
      </div>
      <Ballot article={a} />
    </article>
  );
}

function DebateMeta({ article: a }: { article: Article }) {
  const t = useTranslations();
  const locale = useLocale();
  const left = a.debate_ends_at ? until(a.debate_ends_at, locale) : null;
  return (
    <p className={s.meta}>
      <span>{t("article.by", { name: a.author ?? t("article.guest") })}</span>
      <span>{left ? t("articles.left", { time: left }) : t("articles.ended")}</span>
    </p>
  );
}

function Ballot({ article: a }: { article: Article }) {
  const t = useTranslations("articles");
  const vote = useVote();
  const { member, fail } = useMember();
  return (
    <div className={s.cross}>
      <button className={clsx(s.arm, s.armYes)} aria-pressed={a.my_vote === "approve"} disabled={vote.isPending} onClick={member(() => vote.mutate({ id: a.id, value: "approve" }, { onError: fail }))}>
        <b>{a.approvals}</b> {t("approve")}
      </button>
      <button className={clsx(s.arm, s.armNo)} aria-pressed={a.my_vote === "reject"} disabled={vote.isPending} onClick={member(() => vote.mutate({ id: a.id, value: "reject" }, { onError: fail }))}>
        {t("reject")} <b>{a.rejections}</b>
      </button>
    </div>
  );
}

export function ArticleView({ id }: { id: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const { data: a, error, isPending, refetch } = useArticle(id);
  if (isPending) return <Loading />;
  if (!a) return <><Back href="/articles" /><Failed error={error} retry={() => refetch()} /></>;
  return (
    <article className={s.stack}>
      <Back href="/articles" />
      <h1 className={s.h1}>{a.title}</h1>
      {a.status === "published" ? (
        <p className={s.meta}>
          <span>{t("article.by", { name: a.author ?? t("article.guest") })}</span>
          <span>{dayMonth(a.published_at ?? a.created_at, locale)}</span>
          <span>{t(`articles.category.${a.category}`)}</span>
        </p>
      ) : <DebateMeta article={a} />}
      {a.status === "debate" && <p className={s.note}>{t("article.debate")}</p>}
      {a.status === "rejected" && <p className={s.note}>{t("article.rejected")}</p>}
      <div className={s.prose}>{a.text}</div>
      {a.source_url && <p><a className={s.link} href={a.source_url} rel="noopener nofollow ugc"><ExternalLink size={18} aria-hidden /> {t("article.source")}</a></p>}
      {a.agent_notes.length > 0 && <p className={s.meta}>{t("articles.agentNoted", { notes: a.agent_notes.join("; ") })}</p>}
      {a.status === "debate" && <div style={{ maxWidth: 420 }}><Ballot article={a} />{a.my_vote && <p className={s.meta}>{t("article.voted")}</p>}</div>}
      <div className={s.actions}>
        <Share title={a.title} path={`/articles/${a.id}`} />
        <Complain type="article" id={a.id} />
      </div>
      <Debate id={a.id} />
    </article>
  );
}

function Debate({ id }: { id: number }) {
  const t = useTranslations("article");
  const locale = useLocale();
  const { data } = useComments(id);
  const add = useComment(id);
  const { member } = useMember();
  const [text, setText] = useState("");
  return (
    <section className={s.block}>
      <div className={s.blockHead}><h2 className={s.h2}>{t("comments")}</h2></div>
      {data?.length === 0 && <p>{t("noComments")}</p>}
      <div className={s.stack}>
        {data?.map((m) => (
          <div key={m.id} className={s.card}>
            <p className={s.prose}>{m.body}</p>
            <div className={s.actions}><span className={s.meta}>{m.username}, {ago(m.created_at, locale)}</span><Complain type="comment" id={m.id} /></div>
          </div>
        ))}
        <form
          className={s.form}
          onSubmit={(e) => {
            e.preventDefault();
            member(() => add.mutate(text, { onSuccess: () => setText("") }))();
          }}
        >
          <label className={s.field}>{t("comment")}<textarea className={s.input} required minLength={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <ErrorLine error={add.error} />
          <div><button className={s.btn} disabled={add.isPending}>{t("send")}</button></div>
        </form>
      </div>
    </section>
  );
}
