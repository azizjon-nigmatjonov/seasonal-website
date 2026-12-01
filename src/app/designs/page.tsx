import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Three designs" };

const DESIGNS = [
  {
    slug: "signpost",
    name: "A. Signpost",
    idea: "Mountain signs in full sun. Status first, huge targets for gloves.",
    best: "Best for riders already on the way. The plainest and fastest to learn.",
    risk: "Least decorative. It needs good photos later to feel warm.",
  },
  {
    slug: "linemap",
    name: "B. Line map",
    idea: "The resort as a metro map. Trails are lines, alerts are service states.",
    best: "Best for planning the evening before. Nobody else has this map.",
    risk: "Dark, so weaker in sunlight, and centred on one resort.",
  },
  {
    slug: "mosaic",
    name: "C. Mosaic",
    idea: "A tiled Tashkent wall. Loud colour, people and gear first.",
    best: "Best for selling, meeting and being remembered. The most local.",
    risk: "Needs discipline: pattern must stay behind content as it grows.",
  },
];

export default function Designs() {
  return (
    <main className="mx-auto max-w-[1500px] px-4 py-8 font-sans text-neutral-900 sm:px-8">
      <h1 className="text-3xl font-bold tracking-tight">Choose a design for Seasonal</h1>
      <p className="mt-2 max-w-[65ch] text-neutral-700">
        Each one is a working example of all four pages. The frames below are live: scroll and click in them,
        or open one full size and make the window narrow to see the phone version.
      </p>
      <div className="mt-8 grid gap-10">
        {DESIGNS.map((d) => (
          <section key={d.slug} className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="grid content-start gap-3">
              <h2 className="text-2xl font-bold">{d.name}</h2>
              <p>{d.idea}</p>
              <p>{d.best}</p>
              <p className="text-neutral-700">{d.risk}</p>
              <Link
                href={`/designs/${d.slug}`}
                className="mt-1 inline-flex min-h-11 w-fit items-center bg-neutral-900 px-5 font-semibold text-white hover:bg-neutral-700"
              >
                Open {d.name.slice(3)}
              </Link>
              <p className="flex flex-wrap gap-x-4 text-neutral-700">
                {["news", "articles", "learn", "sale"].map((v) => (
                  <a key={v} className="py-1 underline underline-offset-4" href={`/designs/${d.slug}#${v}`}>
                    {v}
                  </a>
                ))}
              </p>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 max-sm:grid-cols-1">
              <iframe
                title={`${d.name} on a computer`}
                src={`/designs/${d.slug}`}
                loading="lazy"
                className="h-[560px] w-full border border-neutral-300 bg-white max-sm:hidden"
              />
              <iframe
                title={`${d.name} on a phone`}
                src={`/designs/${d.slug}`}
                loading="lazy"
                className="h-[560px] w-[320px] border border-neutral-300 bg-white max-xl:hidden max-sm:block max-sm:w-full"
              />
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
