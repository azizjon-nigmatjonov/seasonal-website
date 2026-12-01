"use client";

import { clsx } from "clsx";
import { trails, type Level } from "../shared/content";
import s from "./linemap.module.css";

/*
 * Our own diagram. Which trail starts and ends where follows the resort's
 * official map; distances and directions are simplified, as on a metro map.
 */
type Line = { n: number; d: string; at: [number, number] };
const LINES: Line[] = [
  { n: 10, d: "M470 84 H352 L228 208 V500 L150 578 V706", at: [228, 330] },
  { n: 7, d: "M463 84 V372 L172 663 V706", at: [330, 505] },
  { n: 6, d: "M448 84 V388 L590 530 V628 L484 734", at: [448, 236] },
  { n: 8, d: "M478 92 L566 180 V286 L484 368", at: [566, 232] },
  { n: 9, d: "M486 84 H560 L670 194 V300 L590 380 H484", at: [670, 248] },
  { n: 1, d: "M640 566 L600 606 H262 L166 702", at: [420, 606] },
  { n: 2, d: "M648 566 V640 L554 734 H486", at: [648, 610] },
  { n: 3, d: "M560 606 V700 L526 734", at: [560, 664] },
  { n: 4, d: "M500 606 L430 676 H318", at: [466, 640] },
  { n: 5, d: "M360 606 L290 676 H210", at: [318, 648] },
];
type Station = { name: string; note: string; x: number; y: number; side: "left" | "right"; dy?: number };
const STATIONS: Station[] = [
  { name: "Summit", note: "2290 m", x: 470, y: 84, side: "right", dy: -26 },
  { name: "Mid-station", note: "gondola", x: 470, y: 380, side: "left" },
  { name: "Amirsoy Express", note: "car park, rental, tickets", x: 470, y: 738, side: "left", dy: 14 },
  { name: "Chalet Express", note: "chairlift, lower station", x: 162, y: 712, side: "right", dy: 30 },
  { name: "Chairlift top", note: "Amirsoy Hills", x: 644, y: 562, side: "left", dy: -24 },
];

export function TrailMap({
  selected, onSelect, alertOn, closedTop,
}: {
  selected: number | null;
  onSelect: (n: number | null) => void;
  alertOn: number[];
  closedTop: boolean;
}) {
  const level = (n: number): Level => trails[n - 1].level;
  return (
    <svg className={clsx(s.map, selected && s.mapFocus)} viewBox="60 20 680 770" role="group" aria-label="Amirsoy trail map">
      <g className={s.lift} aria-hidden="true">
        <path d="M470 84 V738" className={clsx(closedTop && s.liftOpenHalf)} />
        {closedTop && <path d="M470 84 V380" className={s.liftClosed} />}
        <path d="M154 704 L262 596 H596 L640 552" className={s.chair} />
      </g>

      {LINES.map((l) => (
        <g
          key={l.n}
          className={clsx(s.line, s[level(l.n)], selected === l.n && s.lineOn)}
          role="button"
          tabIndex={0}
          aria-pressed={selected === l.n}
          aria-label={`${l.n}, ${trails[l.n - 1].name}, ${level(l.n)}${alertOn.includes(l.n) ? ", alert" : ""}`}
          onClick={() => onSelect(selected === l.n ? null : l.n)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(selected === l.n ? null : l.n);
            }
          }}
        >
          <path d={l.d} className={s.hit} />
          <path d={l.d} className={s.track} />
          <circle cx={l.at[0]} cy={l.at[1]} r="17" className={s.bullet} />
          <text x={l.at[0]} y={l.at[1]} className={s.bulletText}>{l.n}</text>
          {alertOn.includes(l.n) && (
            <g transform={`translate(${l.at[0] + 24} ${l.at[1] - 24})`} aria-hidden="true">
              <path d="M0 -15 17 14H-17Z" className={s.warn} />
              <path d="M0 -5v8M0 8v1" className={s.warnMark} />
            </g>
          )}
        </g>
      ))}

      {STATIONS.map((st) => (
        <g key={st.name} aria-hidden="true">
          <rect x={st.x - 26} y={st.y - 12} width="52" height="24" rx="12" className={s.station} />
          <text
            x={st.side === "right" ? st.x + 40 : st.x - 40}
            y={st.y + (st.dy ?? 0)}
            textAnchor={st.side === "right" ? "start" : "end"}
            className={s.stationName}
          >
            {st.name}
            <tspan x={st.side === "right" ? st.x + 40 : st.x - 40} dy="20" className={s.stationNote}>{st.note}</tspan>
          </text>
        </g>
      ))}
    </svg>
  );
}
