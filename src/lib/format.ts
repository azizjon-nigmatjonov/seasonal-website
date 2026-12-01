import type { Locale } from "./i18n/config";

/** 500 000, with spaces that do not break. */
export const som = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, " ");
export const digits = (s: string) => Number(s.replace(/\D/g, "")) || 0;

const UZ_DAYS = ["yak", "du", "se", "chor", "pay", "jum", "shan"];
const UZ_MONTHS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
const TZ = "Asia/Tashkent";

function parts(iso: string) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), date: Number(p.day), month: Number(p.month) - 1, time: `${p.hour}:${p.minute}` };
}
// Browsers know Uzbek Latin dates unevenly, so those are ours.
export function weekday(iso: string, locale: Locale): string {
  if (locale === "uz") return UZ_DAYS[parts(iso).day];
  return new Intl.DateTimeFormat(locale, { timeZone: TZ, weekday: "short" }).format(new Date(iso));
}
export function dayMonth(iso: string, locale: Locale): string {
  const p = parts(iso);
  if (locale === "uz") return `${p.date}-${UZ_MONTHS[p.month]}`;
  return new Intl.DateTimeFormat(locale, { timeZone: TZ, day: "numeric", month: "short" }).format(new Date(iso));
}
export const clock = (iso: string) => parts(iso).time;

export function ago(iso: string, locale: Locale, now = Date.now()): string {
  const min = Math.max(0, Math.round((now - Date.parse(iso)) / 60000));
  const w = { uz: ["hozirgina", "daq. oldin", "soat oldin"], ru: ["только что", "мин назад", "ч назад"], en: ["just now", "min ago", "h ago"] }[locale];
  if (min < 1) return w[0];
  if (min < 60) return `${min} ${w[1]}`;
  if (min < 24 * 60) return `${Math.round(min / 60)} ${w[2]}`;
  return dayMonth(iso, locale);
}
/** Time until then, "9 h" or "40 min"; null when it has passed. */
export function until(iso: string, locale: Locale, now = Date.now()): string | null {
  const min = Math.ceil((Date.parse(iso) - now) / 60000);
  if (min <= 0) return null;
  const w = { uz: ["daq.", "soat"], ru: ["мин", "ч"], en: ["min", "h"] }[locale];
  return min < 60 ? `${min} ${w[0]}` : `${Math.round(min / 60)} ${w[1]}`;
}
const DAY = 86_400_000;
const inTashkent = (ms: number) => new Date(ms + 5 * 3_600_000).toISOString();
/** "2026-12-06", for a date field. */
export const dayValue = (iso: string | number) => inTashkent(typeof iso === "number" ? iso : Date.parse(iso)).slice(0, 10);
export const timeValue = (iso: string) => inTashkent(Date.parse(iso)).slice(11, 16);
export const dayIn = (days: number) => dayValue(Date.now() + days * DAY);
/** The next such day, not today. 6: Saturday, 0: Sunday. */
export function nextDay(day: number): string {
  const today = new Date(`${dayIn(0)}T00:00:00Z`).getUTCDay();
  return dayIn((day - today + 7) % 7 || 7);
}
/** "2026-12-06T06:30" as Tashkent time. */
export const tashkentIso = (local: string) => `${local}:00+05:00`;

export const phoneText = (p: string) => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, "+998 $1 $2-$3-$4");
