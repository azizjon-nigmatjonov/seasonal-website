"use client";

import { clsx } from "clsx";
import { useState } from "react";
import { useLocale, useTranslations } from "use-intl";
import trailsJson from "@/data/trails.json";
import type { Severity } from "@/lib/api/types";
import { som } from "@/lib/format";
import s from "@/styles/sign.module.css";

export type Level = "green" | "blue" | "red";
export type Trail = {
  number: number; name: string; level: Level; length_m: number; drop_m: number; gradient_pct: number; desc: Record<"uz" | "ru" | "en", string>;
};
export const trails = trailsJson as Trail[];

export function Disc({ t }: { t: Pick<Trail, "number" | "level"> }) {
  return <span className={clsx(s.disc, s[t.level])}>{t.number}</span>;
}

export function Pictogram({ severity }: { severity: Severity }) {
  const t = useTranslations("alert.severity");
  const label = t(severity);
  if (severity === "danger")
    return (
      <svg viewBox="0 0 96 96" className={s.picto} role="img" aria-label={label}>
        <circle cx="48" cy="48" r="44" fill="var(--red)" />
        <rect x="20" y="39" width="56" height="18" rx="3" fill="#fff" />
      </svg>
    );
  if (severity === "warning")
    return (
      <svg viewBox="0 0 96 96" className={s.picto} role="img" aria-label={label}>
        <rect x="18" y="18" width="60" height="60" rx="6" transform="rotate(45 48 48)" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="4" />
        <path d="M48 26v44M29 37l38 22M67 37 29 59M42 30l6 6 6-6M42 66l6-6 6 6" stroke="var(--ink)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg viewBox="0 0 96 96" className={s.picto} role="img" aria-label={label}>
      <rect x="8" y="8" width="80" height="80" rx="10" fill="var(--blue)" />
      <path d="M48 44v28M48 25v3" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
    </svg>
  );
}

/** Piste poles: each confirmation plants one. */
export function Poles({ count, needed, label }: { count: number; needed: number; label: string }) {
  return (
    <span className={s.poles} role="img" aria-label={label}>
      {Array.from({ length: needed }, (_, i) => <span key={i} className={clsx(s.pole, i < count && s.planted)} style={{ "--n": i } as React.CSSProperties} />)}
    </span>
  );
}

const LONGEST = Math.max(...trails.map((t) => t.length_m));
const HIGHEST = Math.max(...trails.map((t) => t.drop_m));
const NOTES: Record<number, "n1" | "n4" | "n9"> = { 1: "n1", 4: "n4", 5: "n4", 9: "n9" };

export function TrailBoard({ wide }: { wide?: boolean }) {
  const t = useTranslations("trail");
  const locale = useLocale();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ol className={clsx(s.board, wide && s.boardWide)}>
      {trails.map((x, n) => (
        <li key={x.number}>
          <button className={s.trail} aria-expanded={open === x.number} onClick={() => setOpen(open === x.number ? null : x.number)}>
            <Disc t={x} />
            <span className={s.trailName}>{x.name}<span className={s.srOnly}>, {t(`level.${x.level}`)}</span></span>
            <svg style={{ "--n": n } as React.CSSProperties} className={clsx(s.slope, s[`${x.level}Line`])} viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
              <path d={`M0 2 L${(x.length_m / LONGEST) * 100} ${2 + (x.drop_m / HIGHEST) * 16}`} vectorEffect="non-scaling-stroke" pathLength={1} />
            </svg>
            <span className={s.trailLen}>{som(x.length_m)} m</span>
          </button>
          {open === x.number && (
            <p className={s.trailText}>
              {x.desc[locale]} {t("drop", { drop: x.drop_m, gradient: x.gradient_pct })} {NOTES[x.number] && t(`note.${NOTES[x.number]}`)}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
