"use client";

import { useId } from "react";

/*
 * Four tile patterns after the modernist facades of Tashkent, drawn for
 * Seasonal. Colours: --t1 ground, --t2 main, --t3 accent, --t4 spark.
 */
export type PatternKind = "star" | "quarter" | "peak" | "ikat";

const TILE: Record<PatternKind, { size: number; draw: React.ReactNode }> = {
  star: {
    size: 80,
    draw: (
      <>
        <path d="M40 4 51 29 76 40 51 51 40 76 29 51 4 40 29 29Z" fill="var(--t2)" />
        <path d="M40 20 46 34 60 40 46 46 40 60 34 46 20 40 34 34Z" fill="var(--t4)" />
        <path d="M0 0h18L0 18ZM80 0v18L62 0ZM0 80V62l18 18ZM80 80H62l18-18Z" fill="var(--t3)" />
      </>
    ),
  },
  quarter: {
    size: 96,
    draw: (
      <>
        <path d="M0 0h48A48 48 0 0 1 0 48Z" fill="var(--t2)" />
        <path d="M96 48v48H48a48 48 0 0 1 48-48Z" fill="var(--t2)" />
        <path d="M48 48H0v48a48 48 0 0 0 48-48Z" fill="var(--t3)" />
        <path d="M48 48V0h48a48 48 0 0 1-48 48Z" fill="var(--t3)" />
        <circle cx="48" cy="48" r="11" fill="var(--t4)" />
      </>
    ),
  },
  peak: {
    size: 72,
    draw: (
      <>
        <path d="M0 72 36 0l36 72Z" fill="var(--t2)" />
        <path d="M36 0 22 28l14 8 14-8Z" fill="var(--t4)" />
        <path d="M36 72V36l36 36Z" fill="var(--t3)" />
      </>
    ),
  },
  ikat: {
    size: 64,
    draw: (
      <>
        <path d="M32 0 48 32 32 64 16 32Z" fill="var(--t2)" />
        <path d="M32 18 39 32 32 46 25 32Z" fill="var(--t4)" />
        <path d="M0 0l8 16-8 16ZM64 0v32l-8-16ZM0 64V32l8 16ZM64 64l-8-16 8-16Z" fill="var(--t3)" />
      </>
    ),
  },
};

export function Pattern({ kind, className, scale = 1 }: { kind: PatternKind; className?: string; scale?: number }) {
  const id = useId();
  const { size, draw } = TILE[kind];
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>
          <rect width={size} height={size} fill="var(--t1)" />
          {draw}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Five petals: each confirmation sets one, five complete the rosette. */
export function Rosette({ count, className, petal }: { count: number; className?: string; petal: string }) {
  const full = count >= 5;
  return (
    <svg viewBox="-60 -60 120 120" className={className} role="img" aria-label={`${Math.min(count, 5)} of 5 confirmed`}>
      {Array.from({ length: 5 }, (_, i) => (
        <path
          key={i}
          d="M0 -10 21 -34 0 -56 -21 -34Z"
          transform={`rotate(${i * 72})`}
          className={petal}
          data-on={i < count}
        />
      ))}
      <circle r="13" className={petal} data-on={full} />
    </svg>
  );
}
