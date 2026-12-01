export const locales = ["uz", "ru", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "uz";
export const LOCALE_COOKIE = "seasonal_locale";

export const localeNames: Record<Locale, string> = { uz: "O‘zbekcha", ru: "Русский", en: "English" };
export const localeTags: Record<Locale, string> = { uz: "uz-Latn", ru: "ru", en: "en" };

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Uzbek has no prefix, the other languages do. */
export function localePath(locale: Locale, path: string): string {
  if (locale === defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** A public pathname split into its language and the rest. */
export function splitLocale(pathname: string): { locale: Locale; rest: string } {
  const seg = pathname.split("/")[1];
  if (isLocale(seg)) return { locale: seg, rest: pathname.slice(seg.length + 1) || "/" };
  return { locale: defaultLocale, rest: pathname };
}
