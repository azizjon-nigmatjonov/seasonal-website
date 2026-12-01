"use client";

import { clsx } from "clsx";
import { MessageCircleQuestion, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, useLayoutEffect, useRef } from "react";
import { useLocale, useTranslations } from "use-intl";
import { useMe, useNotices } from "@/lib/api/queries";
import { localeNames, localePath, locales, type Locale } from "@/lib/i18n/config";
import { arrive } from "@/lib/motion";
import s from "@/styles/sign.module.css";
import { tabOf, Tabs, useRest } from "./tabs";
import { Link } from "./ui";
import { Waiting } from "./waiting";

const LiveTabs = () => <Tabs rest={useRest()} />;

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
  const unread = useNotices(!!me).data?.unread ?? 0;
  if (me)
    return (
      <Link className={clsx(s.topLink, s.account)} href="/me" aria-label={unread ? t("meNew", { n: unread }) : t("me")}>
        <span className={s.avatar}>
          {/* eslint-disable-next-line @next/next/no-img-element -- served by our own API, already resized */}
          {me.photo ? <img src={me.photo} alt="" width={36} height={36} /> : <UserRound size={22} aria-hidden />}
          {unread > 0 && <b key={unread} className={s.badge}>{unread > 9 ? "9+" : unread}</b>}
        </span>
        <span className={s.wide}>{me.username}</span>
      </Link>
    );
  return <Link className={s.topLink} href="/join">{t("join")}</Link>;
}

const depth = (rest: string) => rest.split("/").filter(Boolean).length;

function PageMotion() {
  const rest = useRest();
  const was = useRef(rest);
  useLayoutEffect(() => {
    const from = was.current;
    was.current = rest;
    const page = document.getElementById("page");
    if (from === rest || !page) return;
    const [a, b] = [tabOf(from), tabOf(rest)];
    if (a >= 0 && b >= 0 && a !== b) arrive(page, b > a ? 36 : -36, 0);
    else arrive(page, 0, depth(rest) >= depth(from) ? 22 : -14);
  }, [rest]);
  return null;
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
        <Suspense fallback={<Tabs rest={null} />}><LiveTabs /></Suspense>
        <Suspense><PageMotion /></Suspense>
        <main id="main" className={s.main}>
          <Suspense><Waiting /></Suspense>
          <div id="page">{children}</div>
        </main>
      </div>
    </>
  );
}
