"use client";

import { clsx } from "clsx";
import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api, ApiError } from "@/lib/api/client";
import type { ChatMessage, ChatReply, PendingAction } from "@/lib/api/types";
import s from "@/styles/sign.module.css";
import { Reply } from "./reply";
import { useErrorText } from "./ui";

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
    mutationFn: (a: PendingAction) => api<ChatReply>("/agent/chat", { method: "POST", body: { approved_action: { tool: a.tool, args: a.args }, lang: locale } }),
    onSuccess: (r) => {
      setAction(null);
      reply(r.reply || t("done"));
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
        {ask.isPending && <p className={s.reply}>{t("thinking")}…</p>}
        {action && (
          <div className={s.note}>
            <p>{action.summary}</p>
            <div className={s.actions} style={{ marginTop: "0.75rem" }}>
              <button className={s.btn} disabled={run.isPending} onClick={() => run.mutate(action)}>{t("confirm")}</button>
              <button className={s.link} onClick={() => setAction(null)}>{t("decline")}</button>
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
