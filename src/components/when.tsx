"use client";

import { clsx } from "clsx";
import { CalendarClock } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "use-intl";
import { dayIn, dayMonth, weekday } from "@/lib/format";
import { calm } from "@/lib/motion";
import s from "@/styles/sign.module.css";
import { Field } from "./ui";

const WIDE = "(min-width: 1000px)";
const watchWide = (f: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};
const useWide = () => useSyncExternalStore(watchWide, () => window.matchMedia(WIDE).matches, () => false);

const two = (n: number) => String(n).padStart(2, "0");
const noon = (date: string) => `${date}T12:00:00+05:00`;
const HOURS = Array.from({ length: 24 }, (_, n) => two(n));

type Props = { date: string; time: string; days?: number; onChange: (date: string, time: string) => void };

/** Date and time: wheels in a sheet on a phone, the browser's own fields on a computer. */
export function When(props: Props) {
  const t = useTranslations("when");
  const wide = useWide();
  const { date, time, days = 180, onChange } = props;
  if (!wide) return <Wheels {...props} />;
  return (
    <div className={clsx(s.two, s.when)}>
      <Field label={t("date")}><input className={s.input} type="date" required min={dayIn(0)} max={dayIn(days - 1)} value={date} onChange={(e) => onChange(e.target.value, time)} /></Field>
      <Field label={t("time")}><input className={s.input} type="time" required value={time} onChange={(e) => onChange(date, e.target.value)} /></Field>
    </div>
  );
}

function Wheels({ date, time, days = 180, onChange }: Props) {
  const t = useTranslations("when");
  const c = useTranslations("common");
  const locale = useLocale();
  const sheet = useRef<HTMLDialogElement>(null);
  // Opened with what is in the field; changes it only with "Done".
  const [draft, setDraft] = useState<{ opened: number; day: number; hour: number; minute: number } | null>(null);
  const opened = draft?.opened;
  const dates = useMemo(() => Array.from({ length: days }, (_, n) => dayIn(n)), [days]);
  const minutes = useMemo(() => [...new Set([...Array.from({ length: 12 }, (_, n) => two(n * 5)), time.slice(3)])].sort(), [time]);
  const names = useMemo(
    () => (opened ? dates.map((d, n) => (n === 0 ? t("today") : n === 1 ? t("tomorrow") : `${weekday(noon(d), locale)}, ${dayMonth(noon(d), locale)}`)) : []),
    [opened, dates, locale, t],
  );

  // A time that has passed rolls forward to the next one.
  useEffect(() => {
    if (!draft || draft.day !== 0) return;
    const timer = setTimeout(() => {
      const now = new Date(Date.now() + 5 * 3_600_000 + 60_000);
      const [h, m] = [now.getUTCHours(), now.getUTCMinutes()];
      if (draft.hour > h || (draft.hour === h && Number(minutes[draft.minute]) >= m)) return;
      const next = minutes.findIndex((x) => Number(x) >= m);
      if (next >= 0) setDraft({ ...draft, hour: h, minute: next });
      else if (h < 23) setDraft({ ...draft, hour: h + 1, minute: 0 });
      else setDraft({ ...draft, day: 1, hour: 0, minute: 0 });
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, minutes]);

  const close = () => sheet.current?.close();
  return (
    <div className={s.field}>
      <span id="when">{t("when")}</span>
      <button
        type="button"
        className={clsx(s.input, s.whenBtn)}
        aria-haspopup="dialog"
        aria-describedby="when"
        onClick={() => {
          // Open first: a hidden wheel can't be turned to its row.
          sheet.current?.showModal();
          setDraft({ opened: (opened ?? 0) + 1, day: Math.max(0, dates.indexOf(date)), hour: Number(time.slice(0, 2)), minute: minutes.indexOf(time.slice(3)) });
        }}
      >
        <CalendarClock size={22} aria-hidden />
        <span>{weekday(noon(date), locale)}, {dayMonth(noon(date), locale)}</span>
        <b>{time}</b>
      </button>
      <dialog ref={sheet} className={s.sheet} aria-label={t("when")} onClick={(e) => e.target === e.currentTarget && close()}>
        {draft && (
          <div className={s.sheetBody}>
            <div className={s.sheetTop}>
              <button type="button" onClick={close}>{c("cancel")}</button>
              <b>{t("when")}</b>
              <button type="button" className={s.sheetDone} onClick={() => { onChange(dates[draft.day], `${HOURS[draft.hour]}:${minutes[draft.minute]}`); close(); }}>{t("done")}</button>
            </div>
            <div className={s.wheels} key={draft.opened}>
              <Wheel label={t("date")} items={names} at={draft.day} onChange={(day) => setDraft((d) => d && { ...d, day })} />
              <Wheel label={t("hour")} items={HOURS} at={draft.hour} onChange={(hour) => setDraft((d) => d && { ...d, hour })} />
              <Wheel label={t("minute")} items={minutes} at={draft.minute} onChange={(minute) => setDraft((d) => d && { ...d, minute })} />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

const ROW = 44;
const TURN = 20; // degrees between rows
const RADIUS = ROW / ((TURN * Math.PI) / 180);

/** Rows lie on a cylinder; the page only scrolls, the bend follows. */
function Wheel({ label, items, at, onChange }: { label: string; items: string[]; at: number; onChange: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const bend = () => {
    const el = box.current;
    if (!el) return;
    const top = el.scrollTop / ROW;
    const rows = el.children;
    for (let n = Math.max(0, Math.floor(top) - 4); n <= Math.min(rows.length - 1, Math.ceil(top) + 4); n++) {
      const d = n - top;
      const angle = Math.max(-88, Math.min(88, d * TURN));
      const rad = (angle * Math.PI) / 180;
      // The inner part bends: the row itself is a snap point and must stay.
      const row = rows[n].firstElementChild as HTMLElement;
      row.style.transform = `translateY(${RADIUS * Math.sin(rad) - d * ROW}px) rotateX(${-angle}deg)`;
      row.style.opacity = String(Math.max(0, Math.cos(rad) ** 2.2 * (Math.abs(d) < 0.5 ? 1 : 0.75)));
    }
  };
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (Math.round(el.scrollTop / ROW) !== at) el.scrollTo({ top: at * ROW, behavior: el.dataset.ready && !calm() ? "smooth" : "instant" });
    el.dataset.ready = "1";
    bend();
  }, [at]);
  const go = (n: number) => onChange(Math.max(0, Math.min(items.length - 1, n)));
  return (
    <div
      ref={box}
      className={s.wheel}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={at}
      aria-valuemin={0}
      aria-valuemax={items.length - 1}
      aria-valuetext={items[at]}
      onScroll={(e) => {
        bend();
        const n = Math.max(0, Math.min(items.length - 1, Math.round(e.currentTarget.scrollTop / ROW)));
        // While it rolls to a row that was asked for, the rows on the way are not chosen.
        if (n !== at && e.currentTarget.dataset.hand) onChange(n);
      }}
      onPointerDown={(e) => { e.currentTarget.dataset.hand = "1"; }}
      onWheel={(e) => { e.currentTarget.dataset.hand = "1"; }}
      onKeyDown={(e) => {
        const by = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5, Home: -items.length, End: items.length }[e.key];
        if (!by) return;
        e.preventDefault();
        delete e.currentTarget.dataset.hand;
        go(at + by);
      }}
    >
      {items.map((x, n) => (
        <span key={x} className={s.wheelRow} aria-hidden="true" onClick={(e) => { delete e.currentTarget.parentElement!.dataset.hand; go(n); }}><span>{x}</span></span>
      ))}
    </div>
  );
}
