import type { Metadata } from "next";
import { BACKEND_URL, edgeHeaders } from "./backend";
import { isLocale, localePath, locales, localeTags, type Locale } from "./i18n/config";
import { getTranslator } from "./i18n/server";

type Key = "nav.articles" | "trip.title" | "trip.open" | "nav.learn" | "nav.sale" | "nav.send" | "teach.title" | "sell.title" | "auth.join" | "auth.login" | "auth.recover" | "me.title" | "me.email" | "owner.title" | "ask.title";
const PRIVATE = new Set<string>(["join", "login", "recover", "reset", "verify", "me", "owner"]);

const languages = (path: string) => Object.fromEntries(locales.map((l) => [localeTags[l], localePath(l, path)]));

export async function pageTitle(params: Promise<{ lang: string }>, key: Key, path: string): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getTranslator(lang);
  const url = `/${path}`;
  return {
    title: t(key),
    alternates: { canonical: localePath(lang, url), languages: languages(url) },
    ...(PRIVATE.has(path) && { robots: { index: false } }),
  };
}

/** What Telegram shows when somebody shares the link. Never blocks the page. */
export async function sharedTitle<T>(api: string, lang: string, path: string, pick: (x: T) => { title: string; description: string; image?: string | null }): Promise<Metadata> {
  const locale: Locale = isLocale(lang) ? lang : "uz";
  try {
    const r = await fetch(`${BACKEND_URL}/api${api}`, { signal: AbortSignal.timeout(2500), headers: { accept: "application/json", ...edgeHeaders() } });
    if (!r.ok) return {};
    const { title, description, image } = pick((await r.json()) as T);
    const url = localePath(locale, path);
    return {
      title,
      description,
      alternates: { canonical: url, languages: languages(path) },
      openGraph: { type: "article", siteName: "Seasonal", title, description, url, ...(image && { images: [image] }) },
    };
  } catch {
    return {};
  }
}
