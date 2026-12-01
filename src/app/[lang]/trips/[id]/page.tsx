import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TripView } from "@/components/trips";
import { Loading } from "@/components/ui";
import type { Trip } from "@/lib/api/types";
import { clock, dayMonth, weekday } from "@/lib/format";
import { isLocale } from "@/lib/i18n/config";
import { getTranslator } from "@/lib/i18n/server";
import { sharedTitle } from "@/lib/seo";

type Props = PageProps<"/[lang]/trips/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = isLocale(lang) ? lang : "uz";
  const t = await getTranslator(locale);
  return sharedTitle<Trip>(`/trips/${Number(id)}`, lang, `/trips/${Number(id)}`, (x) => ({
    title: `${t("trip.title")}: ${weekday(x.starts_at, locale)}, ${dayMonth(x.starts_at, locale)} ${clock(x.starts_at)}`,
    description: [x.meeting_point, t("trip.people", { n: x.people, size: x.size }), t("trip.cars", { n: x.cars })].join(", "),
  }));
}

async function View({ params }: Pick<Props, "params">) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return <TripView id={id} />;
}

export default function Page({ params }: Props) {
  return <Suspense fallback={<Loading />}><View params={params} /></Suspense>;
}
