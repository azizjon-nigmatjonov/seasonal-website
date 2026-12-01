import type { Gear } from "@/lib/api/types";

/*
 * Gear and people, drawn for Seasonal. Colours come from the design:
 * --a1 (main), --a2 (second), --a3 (dark), --a4 (light).
 */

type P = { className?: string };
const c = { 1: "var(--a1)", 2: "var(--a2)", 3: "var(--a3)", 4: "var(--a4)" };

function Board() {
  return (
    <g transform="rotate(14 100 100)">
      <path d="M72 26c0-14 12-22 28-22s28 8 28 22c0 22-7 46-7 74s7 52 7 74c0 14-12 22-28 22s-28-8-28-22c0-22 7-46 7-74s-7-52-7-74Z" fill={c[1]} />
      <path d="M79 100c0-9-.8-18-1.9-26.500 14-6 32-6 45.800 0C121.800 82 121 91 121 100s.8 18 1.900 26.500c-13.800 6-31.800 6-45.800 0C78.200 118 79 109 79 100Z" fill={c[2]} />
      <g fill={c[3]}>
        <rect x="76" y="56" width="48" height="13" rx="6.500" />
        <rect x="76" y="131" width="48" height="13" rx="6.500" />
        <rect x="90" y="47" width="20" height="31" rx="6" />
        <rect x="90" y="122" width="20" height="31" rx="6" />
      </g>
      <path d="M100 12v24M100 164v24" stroke={c[4]} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function Skis() {
  const ski = (
    <>
      <path d="M-13 92c0 5 5 8 13 8s13-3 13-8c0-12-6-40-6-82 0-34 5-62 5-82 0-14-6-24-12-28-6 4-12 14-12 28 0 20 5 48 5 82 0 42-6 70-6 82Z" fill={c[1]} />
      <path d="M-9 -74c0-8 4-15 9-18 5 3 9 10 9 18 0 8-.8 17-1.700 26h-14.600C-8.200-57-9-66-9-74Z" fill={c[2]} />
      <rect x="-8" y="-12" width="16" height="22" rx="5" fill={c[3]} />
      <rect x="-9" y="18" width="18" height="26" rx="5" fill={c[3]} />
    </>
  );
  return (
    <>
      <g transform="translate(80 100) rotate(-9)">{ski}</g>
      <g transform="translate(122 100) rotate(9)">{ski}</g>
    </>
  );
}

function Boots() {
  return (
    <>
      <path d="M62 22h62c6 0 10 4 10 10l-4 66c22 8 46 18 46 46v22H40v-34c10-18 14-44 14-72V32c0-6 2-10 8-10Z" fill={c[1]} />
      <path d="M54 46h79l-1.500 18H54.700Z" fill={c[2]} />
      <path d="M40 152h136v14c0 8-5 14-13 14H53c-8 0-13-6-13-14Z" fill={c[3]} />
      <path d="M100 84l30 6M96 102l34 8M96 120l48 12" stroke={c[4]} strokeWidth="6" strokeLinecap="round" />
      <path d="M62 22h62c6 0 10 4 10 10l-.4 6H54v-6c0-6 2-10 8-10Z" fill={c[3]} />
    </>
  );
}

function Helmet() {
  return (
    <>
      <path d="M26 112c0-46 32-82 76-82s74 32 74 76c0 8-1 14-3 20-2 8-8 12-16 12H54c-18 0-28-10-28-26Z" fill={c[1]} />
      <path d="M102 30c44 0 74 32 74 76H120c-4-32-14-58-34-74 5-1 10-2 16-2Z" fill={c[2]} />
      <path d="M36 138h138c0 12-6 18-16 18H60c-14 0-22-6-24-18Z" fill={c[3]} />
      <path d="M62 72l22-8M58 92l28-8" stroke={c[4]} strokeWidth="7" strokeLinecap="round" />
      <path d="M62 156c2 16 12 24 28 26" stroke={c[3]} strokeWidth="7" fill="none" strokeLinecap="round" />
    </>
  );
}

function Goggles() {
  return (
    <>
      <path d="M6 88c16-8 30-12 42-14l2 46c-14 2-28 6-44 12Zm188 0c-16-8-30-12-42-14l-2 46c14 2 28 6 44 12Z" fill={c[2]} />
      <path d="M46 62c16-8 34-12 54-12s38 4 54 12c10 5 14 13 14 24v24c0 24-14 38-34 38-14 0-20-8-34-8s-20 8-34 8c-20 0-34-14-34-38V86c0-11 4-19 14-24Z" fill={c[3]} />
      <path d="M56 72c13-6 28-9 44-9s31 3 44 9c6 3 9 8 9 15v21c0 16-9 25-22 25-12 0-17-8-31-8s-19 8-31 8c-13 0-22-9-22-25V87c0-7 3-12 9-15Z" fill={c[1]} />
      <path d="M62 102c8-16 22-26 44-30" stroke={c[4]} strokeWidth="8" strokeLinecap="round" fill="none" />
    </>
  );
}

function Jacket() {
  return (
    <>
      <path d="M72 26l28 12 28-12 26 14c6 3 9 8 10 14l16 98-26 8-8-42v68H54v-68l-8 42-26-8 16-98c1-6 4-11 10-14Z" fill={c[1]} />
      <path d="M36 54c1-6 4-11 10-14l26-14 28 12 28-12 26 14c6 3 9 8 10 14l5 30H31Z" fill={c[2]} />
      <path d="M72 26c4-10 14-16 28-16s24 6 28 16l-28 18Z" fill={c[3]} />
      <path d="M100 44v142" stroke={c[3]} strokeWidth="5" />
      <path d="M66 128l16 14M134 128l-16 14" stroke={c[4]} strokeWidth="6" strokeLinecap="round" />
    </>
  );
}

function Pants() {
  return (
    <>
      <path d="M62 24h76l14 152h-38l-14-92-14 92H48Z" fill={c[1]} />
      <path d="M62 24h76l2 24H60Z" fill={c[3]} />
      <path d="M56 100l-4 40M144 100l4 40" stroke={c[2]} strokeWidth="7" strokeLinecap="round" />
    </>
  );
}

function Glove() {
  return (
    <>
      <path d="M70 130V64c0-8 5-14 12-14s12 6 12 14c0-14 2-24 12-24s12 9 12 20c2-8 8-10 13-8 7 2 9 9 8 18l-6 60Z" fill={c[1]} />
      <path d="M70 112c-8-8-14-20-24-26-7-4-15 4-11 12 9 18 18 36 35 46Z" fill={c[1]} />
      <path d="M66 130h70l4 46H62Z" fill={c[3]} />
      <path d="M66 146h72" stroke={c[2]} strokeWidth="8" />
    </>
  );
}

function Poles() {
  return (
    <g strokeLinecap="round" fill="none">
      <path d="M66 24l28 154M134 24l-28 154" stroke={c[1]} strokeWidth="8" />
      <path d="M62 14l5 28M138 14l-5 28" stroke={c[3]} strokeWidth="16" />
      <path d="M76 158l28-5M124 158l-28-5" stroke={c[2]} strokeWidth="8" />
    </g>
  );
}

function Binding() {
  return (
    <>
      <ellipse cx="100" cy="158" rx="66" ry="18" fill={c[3]} />
      <path d="M52 152c0-60 4-112 14-124 14-8 24 4 24 18l2 106Z" fill={c[1]} />
      <path d="M72 96c24-8 48-2 70 12l-5 16c-20-10-42-14-63-10ZM76 128c20-4 46 0 70 10l-4 14c-22-8-44-11-64-8Z" fill={c[2]} />
    </>
  );
}

function Bag() {
  return (
    <>
      <path d="M72 42c0-34 56-34 56 0" stroke={c[3]} strokeWidth="9" fill="none" />
      <rect x="44" y="40" width="112" height="140" rx="22" fill={c[1]} />
      <path d="M58 106h84v46c0 8-6 14-14 14H72c-8 0-14-6-14-14Z" fill={c[2]} />
      <path d="M58 118h84M52 78h96" stroke={c[3]} strokeWidth="5" />
    </>
  );
}

function Protection() {
  return (
    <>
      <path d="M100 22l62 20v52c0 42-26 68-62 84-36-16-62-42-62-84V42Z" fill={c[1]} />
      <path d="M100 48l38 12v36c0 26-16 42-38 54-22-12-38-28-38-54V60Z" fill={c[2]} />
      <path d="M100 48v102M62 92h76" stroke={c[3]} strokeWidth="6" />
    </>
  );
}

function Other() {
  return (
    <>
      <path d="M36 60 92 28h72v72l-76 76-62-62Z" fill={c[1]} />
      <circle cx="140" cy="54" r="11" fill={c[4]} />
      <path d="M74 112l28 28M94 92l28 28" stroke={c[2]} strokeWidth="9" strokeLinecap="round" />
    </>
  );
}

const ART: Record<Gear, () => React.ReactNode> = {
  snowboard: Board, ski: Skis, boots: Boots, helmet: Helmet, goggles: Goggles, jacket: Jacket, pants: Pants, gloves: Glove,
  poles: Poles, bindings: Binding, protection: Protection, bag: Bag, other: Other,
};

export function GearArt({ art, className }: { art: Gear } & P) {
  const Draw = ART[art] ?? Other;
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <Draw />
    </svg>
  );
}

/** A drawn rider where an instructor's photo will be. */
export function Portrait({ look, className }: { look: 1 | 2 | 3 | 4 } & P) {
  const hat = look % 2 === 1;
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <rect width="200" height="200" fill="var(--p-bg, var(--a4))" />
      <path d="M0 150 46 96l30 32 38-58 86 92v38H0Z" fill="var(--p-hill, var(--a2))" opacity=".35" />
      <path d="M34 200c2-38 26-58 66-58s64 20 66 58Z" fill={c[1]} />
      <path d="M70 148c8 12 18 18 30 18s22-6 30-18l-8-10H78Z" fill={c[3]} />
      <path d="M64 84c0-24 14-38 36-38s36 14 36 38v16c0 28-16 44-36 44s-36-16-36-44Z" fill="var(--p-skin, #c98f68)" />
      {look === 2 && <path d="M60 92c-2 30 4 46 12 58 2-18 0-40-2-62Zm80 0c2 30-4 46-12 58-2-18 0-40 2-62Z" fill={c[3]} />}
      {hat ? (
        <>
          <path d="M58 78c0-30 16-48 42-48s42 18 42 48Z" fill={c[2]} />
          <rect x="54" y="68" width="92" height="18" rx="9" fill={c[1]} />
        </>
      ) : (
        <path d="M54 92c0-36 18-58 46-58s46 22 46 58l-4 4H58Z" fill={c[2]} />
      )}
      <path d="M60 86c0-5 4-9 9-9h62c5 0 9 4 9 9v8c0 10-8 18-18 18-9 0-13-6-22-6s-13 6-22 6c-10 0-18-8-18-18Z" fill={c[3]} />
      <path d="M72 92c3-6 9-9 18-9" stroke={c[4]} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d={look > 2 ? "M86 124c8 7 20 7 28 0" : "M88 126c8 4 16 4 24 0"} stroke="#6b3d22" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Star({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700L12 17.500l-6 3.300 1.300-6.700-5-4.600 6.800-.8Z" fill="currentColor" />
    </svg>
  );
}
