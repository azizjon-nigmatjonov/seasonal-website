"use client";

import { clsx } from "clsx";
import { BookOpen, CarFront, GraduationCap, Newspaper, Send, Tag } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "use-intl";
import { splitLocale } from "@/lib/i18n/config";
import { calm } from "@/lib/motion";
import s from "@/styles/sign.module.css";
import { Link } from "./ui";

const NAV = [
  { href: "/", key: "news", icon: Newspaper },
  { href: "/trips", key: "trips", icon: CarFront },
  { href: "/send", key: "send", icon: Send },
  { href: "/learn", key: "learn", icon: GraduationCap },
  { href: "/sale", key: "sale", icon: Tag },
  // Computers have room; on a phone the News page leads there.
  { href: "/articles", key: "articles", icon: BookOpen },
] as const;
const ON_PHONE = NAV.slice(0, 5);

export function useRest() {
  return splitLocale(usePathname()).rest;
}
const within = (rest: string, href: string) =>
  href === "/" ? rest === "/" : rest === href || rest.startsWith(`${href}/`) || (href === "/learn" && rest === "/teach");
/** Where a page stands in the menu, -1 for pages that are not in it. */
export const tabOf = (rest: string) => NAV.findIndex((x) => within(rest, x.href));

function Label({ item: { key, icon: Icon } }: { item: (typeof NAV)[number] }) {
  const t = useTranslations("nav");
  return (
    <>
      <Icon aria-hidden />
      {key === "send" ? (
        <>
          <span className={s.short}>{t("sendShort")}</span>
          <span className={s.wide}>{t("send")}</span>
        </>
      ) : (
        t(key)
      )}
    </>
  );
}

/**
 * A bar of liquid glass on a phone, the signpost on a computer. The drop runs to the tab that was
 * tapped, its front edge first, and a finger can also pull it along the bar.
 */
export function Tabs({ rest }: { rest: string | null }) {
  const t = useTranslations("nav");
  const bar = useRef<HTMLElement>(null);
  const drop = useRef<HTMLSpanElement>(null);
  const grab = useRef<{ x: number; held: boolean } | null>(null);
  const here = rest === null ? -1 : tabOf(rest);
  // Where the drop is going, until the page itself has changed.
  const [aim, setAim] = useState<{ at: number; from: string | null } | null>(null);
  const shown = aim && aim.from === rest ? aim.at : here;
  const visible = shown >= 0 && shown < ON_PHONE.length;
  const [spot, setSpot] = useState({ at: visible ? shown : 0, right: true });
  if (visible && shown !== spot.at) setSpot({ at: shown, right: shown > spot.at });

  useEffect(() => {
    if (!aim) return;
    const timer = setTimeout(() => setAim(null), 5000);
    return () => clearTimeout(timer);
  }, [aim]);

  const last = useRef(spot.at);
  useEffect(() => {
    if (last.current === spot.at) return;
    last.current = spot.at;
    if (calm()) return;
    drop.current?.animate({ transform: ["none", "scaleY(0.84)", "scaleY(1.05)", "none"], offset: [0, 0.35, 0.75, 1] }, { duration: 520, easing: "ease-out" });
  }, [spot.at]);

  const place = (x: number) => {
    const box = bar.current?.getBoundingClientRect();
    if (!box) return 0;
    bar.current?.style.setProperty("--x", `${x - box.left}px`);
    return Math.min(ON_PHONE.length - 1, Math.max(0, Math.floor(((x - box.left) / box.width) * ON_PHONE.length)));
  };
  const release = () => {
    grab.current = null;
    bar.current?.removeAttribute("data-touch");
  };

  return (
    <nav
      ref={bar}
      className={s.nav}
      aria-label={t("pages")}
      data-dir={spot.right ? "right" : "left"}
      style={{ "--at": spot.at } as React.CSSProperties}
      onPointerDown={(e) => {
        if (e.button !== 0 || window.matchMedia("(min-width: 1000px)").matches) return;
        place(e.clientX);
        grab.current = { x: e.clientX, held: false };
        bar.current?.setAttribute("data-touch", "");
      }}
      onPointerMove={(e) => {
        if (!grab.current) return;
        const at = place(e.clientX);
        if (!grab.current.held) {
          if (Math.abs(e.clientX - grab.current.x) < 14) return;
          grab.current.held = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (at !== shown) setAim({ at, from: rest });
      }}
      onPointerUp={(e) => {
        const held = grab.current?.held;
        release();
        if (!held) return;
        const at = place(e.clientX);
        if (at === here) setAim(null);
        else bar.current?.querySelectorAll("a")[at]?.click();
      }}
      onPointerCancel={() => {
        if (grab.current?.held) setAim(null);
        release();
      }}
      onPointerLeave={() => !grab.current?.held && release()}
    >
      <Glass />
      {NAV.map((item, n) => (
        <Link
          key={item.href}
          href={item.href}
          draggable={false}
          className={clsx(s.plate, item.key === "send" && s.plateSend, item.key === "articles" && s.plateWide)}
          aria-current={n === here ? "page" : undefined}
          onClick={(e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && setAim({ at: n, from: rest })}
        >
          <Label item={item} />
        </Link>
      ))}
      <span ref={drop} className={s.drop} data-off={!visible || undefined} data-send={ON_PHONE[spot.at].key === "send" || undefined} aria-hidden="true">
        <span className={s.dropSkin} />
        <span className={s.dropRow}>{ON_PHONE.map((item) => <span key={item.href} className={s.plate}><Label item={item} /></span>)}</span>
      </span>
    </nav>
  );
}

/** Red and blue say how far each point of the backdrop is shifted: nothing in the middle, more near the edge. */
function edges(w: number, h: number) {
  const rim = 13;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x"><stop stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="#00f"/><stop offset="1" stop-color="#000"/></linearGradient><filter id="f"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="${w}" height="${h}"/><rect width="${w}" height="${h}" fill="url(#x)"/><rect width="${w}" height="${h}" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="${rim}" y="${rim}" width="${w - rim * 2}" height="${h - rim * 2}" rx="${h / 2 - rim}" fill="#800080" filter="url(#f)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Bends what is behind the edge of the bar. Only Chromium can do that to a backdrop; elsewhere it is blurred. */
function Glass() {
  const glass = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = glass.current;
    const { userAgentData, deviceMemory = 8 } = navigator as Navigator & { userAgentData?: unknown; deviceMemory?: number };
    if (!el || !userAgentData || deviceMemory < 4) return;
    const watch = new ResizeObserver(() => el.offsetWidth && setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <>
      <span ref={glass} className={s.glass} data-bend={size ? "" : undefined} aria-hidden="true" />
      {size && (
        <svg className={s.srOnly} width="0" height="0" aria-hidden="true">
          <filter id="bend" x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={edges(size.w, size.h)} x="0" y="0" width={size.w} height={size.h} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="38" xChannelSelector="R" yChannelSelector="B" />
          </filter>
        </svg>
      )}
    </>
  );
}
