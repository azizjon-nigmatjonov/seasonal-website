"use client";

import { clsx } from "clsx";
import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api, ApiError } from "@/lib/api/client";
import type { ChatMessage, ChatReply, PendingAction } from "@/lib/api/types";
import { clock, dayMonth } from "@/lib/format";
import s from "@/styles/sign.module.css";
import { Reply } from "./reply";
import { useErrorText } from "./ui";

/** What will be saved, one line each. */
function Summary({ rows }: { rows: PendingAction["summary"] }) {
  const t = useTranslations();
  const locale = useLocale();
  const label = (k: string) => (t.has(`card.${k}` as "card.kind") ? t(`card.${k}` as "card.kind") : k);
  const value = (k: string, v: string) => {
    if (k === "starts_at" && !Number.isNaN(Date.parse(v))) return `${dayMonth(v, locale)}, ${clock(v)}`;
    if (k === "kind") return t(v === "alert" ? "card.alert" : "card.article");
    if (k === "mode") return t(v === "rent" ? "sell.rent" : "sell.sale");
    if (k === "condition" && t.has(`sale.condition.${v}` as "sale.condition.good")) return t(`sale.condition.${v}` as "sale.condition.good");
    return v;
  };
  return <dl className={s.summary}>{rows.map(([k, v]) => <div key={k}><dt>{label(k)}</dt><dd>{value(k, v)}</dd></div>)}</dl>;
}

export function AskView() {
  const t = useTranslations("ask");
  const locale = useLocale();
  const say = useErrorText();
  const qc = useQueryClient();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [action, setAction] = useState<PendingAction | null>(null);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const reply = (content: string) => setMessages((m) => [...m, { role: "assistant", content }]);

  const ask = useMutation({
    mutationFn: (all: ChatMessage[]) => api<ChatReply>("/agent/chat", { method: "POST", body: { messages: all.slice(-30), lang: locale } }),
    onSuccess: (r) => {
      if (r.reply || !r.pending_action) reply(r.reply || "…");
      setAction(r.pending_action);
    },
  });
  // The write happens only here, after a tap, and no model is involved.
  const run = useMutation({
    mutationFn: async (a: PendingAction) => {
      const r = await api<ChatReply>("/agent/chat", { method: "POST", body: { approved_action: { tool: a.tool, args: a.args }, lang: locale } });
      if (!r.done) throw new ApiError(400, r.reply);
      return JSON.parse(r.reply) as { id?: number };
    },
    onSuccess: ({ id }, { tool }) => {
      setAction(null);
      reply(tool === "create_trip" ? t("didTrip", { path: `/trips/${id}` }) : tool === "create_listing" ? t("didListing", { path: `/sale/${id}` }) : t("didInfo", { path: "/" }));
      qc.invalidateQueries();
    },
  });
  useEffect(() => {
    if (!messages.length) return;
    const answered = messages.at(-1)?.role === "assistant" && !action;
    const answers = document.querySelectorAll(`.${s.reply}`);
    if (answered) answers[answers.length - 1]?.scrollIntoView({ block: "start" });
    else end.current?.scrollIntoView({ block: "end" });
  }, [messages, action, ask.isPending]);

  const submit = (content: string) => {
    const line = content.trim();
    if (!line || ask.isPending) return;
    const all: ChatMessage[] = [...messages, { role: "user", content: line }];
    setMessages(all);
    setAction(null);
    run.reset();
    setText("");
    ask.mutate(all);
  };
  const error = ask.error ?? run.error;
  const errorText = error instanceof ApiError && error.status === 503 ? t("off") : error instanceof ApiError && error.status === 429 ? t("limit") : error ? say(error) : null;

  return (
    <>
      <h1 className={s.h1}>{t("title")}</h1>
      <p className={s.lead}>{t("lead")}</p>
      <div className={s.chat} aria-live="polite">
        {messages.length === 0 && (
          <div className={s.stack}>
            {(["s1", "s2", "s3", "s4"] as const).map((k) => <button key={k} className={clsx(s.btn, s.btnLine)} style={{ justifyContent: "flex-start", textAlign: "left" }} onClick={() => submit(t(k))}>{t(k)}</button>)}
          </div>
        )}
        {messages.map((m, n) => m.role === "user" ? <p key={n} className={s.said}>{m.content}</p> : <Reply key={n} text={m.content} />)}
        {ask.isPending && <p className={clsx(s.reply, s.thinking)}>{t("thinking")}</p>}
        {action && (
          <div className={s.note}>
            <Summary rows={action.summary} />
            <div className={s.actions} style={{ marginTop: "0.75rem" }}>
              <button className={s.btn} disabled={run.isPending} onClick={() => run.mutate(action)}>{t("confirm")}</button>
              <button className={s.link} onClick={() => { setAction(null); run.reset(); }}>{t("decline")}</button>
            </div>
          </div>
        )}
        {errorText && <p className={s.err} role="alert">{errorText}</p>}
        <div ref={end} />
      </div>
      <form className={s.bar} onSubmit={(e) => { e.preventDefault(); submit(text); }}>
        <div className={s.askForm}>
          <input className={s.input} value={text} maxLength={2000} enterKeyHint="send" aria-label={t("title")} placeholder={t("placeholder")} onChange={(e) => setText(e.target.value)} />
          <button className={clsx(s.btn, s.btnGo)} aria-label={t("send")} disabled={ask.isPending}><SendHorizontal size={22} aria-hidden /></button>
        </div>
      </form>
      <p className={s.meta}>{t("notes")}</p>
    </>
  );
}
