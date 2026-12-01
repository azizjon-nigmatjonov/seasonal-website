"use client";

import { clsx } from "clsx";
import { Check, Send } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "use-intl";
import { api } from "@/lib/api/client";
import { useMe, useTelegram, useTelegramLink } from "@/lib/api/queries";
import s from "@/styles/sign.module.css";
import { ErrorLine, SureButton, useMember } from "./ui";

/**
 * A plain link, so that a phone opens the Telegram app itself. Its address is
 * asked for beforehand; the code in it works once and for minutes.
 */
function Connect({ label, className }: { label: string; className?: string }) {
  const t = useTranslations("telegram");
  const locale = useLocale();
  const { data: me } = useMe();
  const [opened, setOpened] = useState(false);
  useTelegram(me?.id, opened);
  const { data: link, error } = useTelegramLink(me?.id, locale);
  return (
    <>
      <a className={className ?? s.btn} href={link?.url} aria-disabled={!link} target="_blank" rel="noopener" onClick={() => setOpened(true)}><Send size={20} aria-hidden /> {label}</a>
      {!link && <ErrorLine error={error} />}
      {opened && <p className={s.meta} role="status">{t("press")}</p>}
    </>
  );
}

/** On /me: connect, or see that it is connected. */
export function TelegramCard({ id }: { id: number }) {
  const t = useTranslations("telegram");
  const qc = useQueryClient();
  const { fail } = useMember();
  const { data } = useTelegram(id);
  const off = useMutation({
    mutationFn: () => api("/telegram", { method: "DELETE" }),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["telegram", id, "link"] });
      qc.setQueryData(["telegram", id], { bot: data?.bot ?? null, linked: false });
    },
    onError: fail,
  });
  if (!data?.bot) return null;
  return (
    <section className={clsx(s.card, s.block)} id="telegram">
      <h2 className={s.h3}>{t("title")}</h2>
      {data.linked ? (
        <>
          <p className={s.fact} role="status"><Check size={20} aria-hidden /> <span>{t("on", { bot: data.bot })}</span></p>
          <div><SureButton className={s.link} onSure={() => off.mutate()}>{t("off")}</SureButton></div>
        </>
      ) : (
        <>
          <p>{t("text")}</p>
          <div className={s.actions}><Connect label={t("connect")} /></div>
        </>
      )}
    </section>
  );
}

/** Where somebody waits for news: the answer, or requests. */
export function TelegramOffer({ what, className }: { what: "answer" | "requests"; className?: string }) {
  const t = useTranslations("telegram");
  const { data: me } = useMe();
  const { data } = useTelegram(me?.id);
  if (!data?.bot || data.linked) return null;
  return <div className={clsx(s.actions, className)}><Connect className={clsx(s.btn, s.btnLine)} label={t(what)} /></div>;
}
