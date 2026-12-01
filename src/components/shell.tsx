"use client";

import { clsx } from "clsx";
import { BookOpen, GraduationCap, MessageCircleQuestion, Newspaper, Send, Tag, UserRound } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";
import { useLocale, useTranslations } from "use-intl";
import { useMe } from "@/lib/api/queries";
import { localeNames, localePath, locales, splitLocale, type Locale } from "@/lib/i18n/config";
import s from "@/styles/sign.module.css";
import { Link } from "./ui";

const NAV = [
  { href: "/", key: "news", icon: Newspaper },
  { href: "/articles", key: "articles", icon: BookOpen },
  { href: "/send", key: "send", icon: Send },
  { href: "/learn", key: "learn", icon: GraduationCap },
  { href: "/sale", key: "sale", icon: Tag },
] as const;

function useRest() {
  return splitLocale(usePathname()).rest;
}
const within = (rest: string, href: string) =>
  href === "/" ? rest === "/" : rest === href || rest.startsWith(`${href}/`) || (href === "/learn" && rest === "/teach");

function Nav({ rest }: { rest: string | null }) {
  const t = useTranslations("nav");
  return (
    <nav className={s.nav} aria-label={t("pages")}>
      {NAV.map(({ href, key, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={clsx(s.plate, key === "send" && s.plateSend)}
          aria-current={rest !== null && within(rest, href) ? "page" : undefined}
        >
          <Icon aria-hidden />
          {key === "send" ? (
            <>
              <span className={s.short}>{t("sendShort")}</span>
              <span className={s.wide}>{t("send")}</span>
            </>
          ) : (
            t(key)
          )}
        </Link>
      ))}
    </nav>
  );
}

const LiveNav = () => <Nav rest={useRest()} />;

function Language() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const rest = useRest();
  const router = useRouter();
  return (
    <span className={s.lang}>
      <select aria-label={t("language")} value={locale} onChange={(e) => router.push(localePath(e.target.value as Locale, rest))}>
        {locales.map((l) => <option key={l} value={l} aria-label={localeNames[l]}>{l.toUpperCase()}</option>)}
      </select>
    </span>
  );
}

function Account() {
  const t = useTranslations("nav");
  const { data: me } = useMe();
  if (me)
    return (
      <Link className={s.topLink} href="/me" aria-label={t("me")}>
        <UserRound size={22} aria-hidden /> <span className={s.wide}>{me.username}</span>
      </Link>
    );
  return <Link className={s.topLink} href="/join">{t("join")}</Link>;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("nav");
  return (
    <>
      <a className={s.skip} href="#main">{t("skip")}</a>
      <div className={s.frame}>
        <header className={s.top}>
          <Link className={s.word} href="/">Seasonal</Link>
          <Link className={s.topLink} href="/ask"><MessageCircleQuestion size={22} aria-hidden /> <span>{t("ask")}</span></Link>
          <Account />
          <Suspense><Language /></Suspense>
        </header>
        <Suspense fallback={<Nav rest={null} />}><LiveNav /></Suspense>
        <main id="main" className={s.main}>{children}</main>
      </div>
    </>
  );
}
