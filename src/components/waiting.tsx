"use client";

import { clsx } from "clsx";
import { toast } from "sonner";
import { useLocale, useTranslations } from "use-intl";
import { useMe, useNotices, useTripAction } from "@/lib/api/queries";
import type { JoinRequest } from "@/lib/api/types";
import { clock, dayMonth, weekday } from "@/lib/format";
import s from "@/styles/sign.module.css";
import { Face } from "./learn";
import { useRest } from "./tabs";
import { Link, SureButton, useMember } from "./ui";

/** On every page, until the owner answers. It has no way to close it. */
export function Waiting() {
  const t = useTranslations("notice");
  const { data: me } = useMe();
  const { data } = useNotices(!!me);
  const rest = useRest();
  // These two pages have the same buttons in them.
  const list = me && rest !== "/me" ? (data?.requests ?? []).filter((r) => rest !== `/trips/${r.trip_id}`) : [];
  if (!list.length) return null;
  const first = list[0];
  return (
    <aside className={s.waiting} aria-label={t("title")} aria-live="polite">
      <RequestRow key={`${first.trip_id}-${first.user_id}`} r={first} more={list.length - 1} />
    </aside>
  );
}

export function RequestRow({ r, more = 0 }: { r: JoinRequest; more?: number }) {
  const t = useTranslations("notice");
  const trip = useTranslations("trip");
  const locale = useLocale();
  const { fail } = useMember();
  const act = useTripAction(r.trip_id);
  const answer = (what: "accept" | "decline") =>
    act.mutate({ path: `/people/${r.user_id}/${what}` }, { onSuccess: () => what === "accept" && toast.success(t("nowIn", { actor: r.username })), onError: fail });
  return (
    <div className={s.request} data-flip={`r${r.trip_id}-${r.user_id}`}>
      <Link className={s.requestWho} href={`/trips/${r.trip_id}`}>
        <span className={s.mini}><Face i={{ id: r.user_id, photo: r.photo, name: r.username }} /></span>
        <span>
          <b>{t("asked", { actor: r.username })}</b>
          <small>{weekday(r.starts_at, locale)}, {dayMonth(r.starts_at, locale)} {clock(r.starts_at)}{r.full ? `. ${trip("full")}` : ""}{more > 0 && <span className={s.state}>{t("more2", { n: more })}</span>}</small>
        </span>
      </Link>
      <div className={s.requestDo}>
        <button className={clsx(s.btn, s.btnOn)} disabled={act.isPending || r.full} aria-label={`${t("yes")}, ${trip("accept")}: ${r.username}`} onClick={() => answer("accept")}>{t("yes")}</button>
        <SureButton className={clsx(s.btn, s.btnLine)} onSure={() => answer("decline")}>{t("no")}</SureButton>
      </div>
    </div>
  );
}
