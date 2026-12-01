"use client";

import { clsx } from "clsx";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import { query, useNews, useSubmission } from "@/lib/api/queries";
import type { ArticleCard, Submission } from "@/lib/api/types";
import s from "@/styles/sign.module.css";
import { ErrorLine, Field, Link } from "./ui";

export function SendView() {
  const t = useTranslations("send");
  const c = useTranslations("common");
  const [kind, setKind] = useState<"alert" | "article">("alert");
  const [text, setText] = useState("");
  const [asked, setAsked] = useState("");
  const send = useMutation({ mutationFn: (body: unknown) => api<Submission>("/submissions", { method: "POST", body }) });
  const news = useNews();
  const similar = useQuery({
    queryKey: ["similar", asked],
    queryFn: () => api<ArticleCard[]>(`/articles/similar${query({ q: asked.slice(0, 400), limit: 3 })}`),
    enabled: kind === "article" && asked.length >= 20,
  });

  if (send.data) return <Result submission={send.data} again={() => { send.reset(); setText(""); setAsked(""); }} />;
  return (
    <>
      <h1 className={s.h1}>{t("title")}</h1>
      <p className={s.lead}>{t("lead")}</p>
      <form
        className={clsx(s.form, s.block)}
        onSubmit={(e) => {
          e.preventDefault();
          const source = String(new FormData(e.currentTarget).get("source") ?? "").trim();
          send.mutate({ kind, text: text.trim(), source_url: source || null, resort: "amirsoy" });
        }}
      >
        <div className={s.checks} role="radiogroup" aria-label={t("title")}>
          {(["alert", "article"] as const).map((k) => (
            <label key={k} className={clsx(s.check, s.choice)}>
              <input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} />
              {k === "alert" ? t("urgent") : t("article")}
              <span>{k === "alert" ? t("urgentText") : t("articleText")}</span>
            </label>
          ))}
        </div>
        <Field label={t("text")} hint={text.trim().length > 0 && text.trim().length < 10 ? t("short") : undefined}>
          <textarea
            className={s.input}
            required
            minLength={10}
            maxLength={8000}
            rows={kind === "alert" ? 3 : 8}
            value={text}
            placeholder={kind === "alert" ? t("urgentHint") : t("articleHint")}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => setAsked(text.trim())}
          />
        </Field>
        {kind === "article" && (
          <Field label={<>{t("source")} ({c("optional")})</>}><input className={s.input} name="source" type="url" inputMode="url" placeholder="https://" /></Field>
        )}
        {!!similar.data?.length && kind === "article" && (
          <div className={s.note}>
            <p>{t("similar")}</p>
            {similar.data.map((a) => <p key={a.id}><Link className={s.inline} href={`/articles/${a.id}`}>{a.title}</Link></p>)}
          </div>
        )}
        {kind === "alert" && !!news.data?.alerts.length && (
          <div className={s.card}>
            <p>{t("already")}</p>
            {news.data.alerts.slice(0, 4).map((a) => <p key={a.id}><Link className={s.inline} href={`/#alert-${a.id}`}>{a.title}</Link></p>)}
          </div>
        )}
        <ErrorLine error={send.error} />
        <div className={s.bar}><button className={clsx(s.btn, s.btnGo)} disabled={send.isPending}>{send.isPending ? t("checking") : t("send")}</button></div>
      </form>
    </>
  );
}

const RESULTS = ["off_topic", "unconfirmed", "confirmed", "debate", "published"] as const;

function Result({ submission, again }: { submission: Submission; again: () => void }) {
  const t = useTranslations("send");
  const { data } = useSubmission(submission);
  const now = data ?? submission;
  const known = RESULTS.find((r) => r === now.status);
  const open = known && known !== "off_topic";
  return (
    <>
      <h1 className={s.h1}>{t("title")}</h1>
      <div className={clsx(s.quiet, s.block)} role="status">
        <p className={s.h3}>{known ? t(known) : now.status === "pending_agent" ? t("checking") : t("off_topic")}</p>
        {now.status === "pending_agent" && <p>{t("waiting")}</p>}
        {now.status === "off_topic" && now.reason && <p className={s.meta}>{now.reason}</p>}
        <div className={s.actions}>
          {open && <Link className={clsx(s.btn, s.btnGo)} href={now.kind === "alert" ? "/" : `/articles/${now.id}`}>{t("see")}</Link>}
          <button className={clsx(s.btn, s.btnLine)} onClick={again}>{t("another")}</button>
        </div>
      </div>
    </>
  );
}
