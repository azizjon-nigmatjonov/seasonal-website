"use client";

import { useLayoutEffect, useRef } from "react";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
/** The person asked their system for less movement. */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The new page comes from the side it stands on: the next tab, deeper, or back. */
export function arrive(el: HTMLElement, x: number, y: number) {
  el.animate(
    [{ opacity: 0.15, transform: calm() ? "none" : `translate(${x}px, ${y}px)` }, { opacity: 1, transform: "none" }],
    { duration: calm() ? 140 : 320, easing: EASE },
  );
}

function spot(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y };
}

/** Things marked `data-flip` travel to their new place when something is added, moved or removed. */
export function useFlip<T extends HTMLElement>() {
  const box = useRef<T>(null);
  const was = useRef<Map<string, { x: number; y: number }>>(null);
  useLayoutEffect(() => {
    if (!box.current) return;
    const before = was.current;
    const now = new Map([...box.current.querySelectorAll<HTMLElement>("[data-flip]")].map((el) => [el.dataset.flip!, { el, ...spot(el) }]));
    was.current = new Map([...now].map(([k, { x, y }]) => [k, { x, y }]));
    if (!before || [...before.keys()].join() === [...now.keys()].join()) return;
    for (const [key, { el, x, y }] of now) {
      const old = before.get(key);
      if (calm() || !old) el.animate({ opacity: [0, 1] }, { duration: 240 });
      else if (old.x !== x || old.y !== y) el.animate([{ transform: `translate(${old.x - x}px, ${old.y - y}px)` }, { transform: "none" }], { duration: 520, easing: EASE });
    }
  });
  return box;
}
