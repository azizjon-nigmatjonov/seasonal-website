import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingView } from "@/components/sale";
import { Loading } from "@/components/ui";
import type { Listing } from "@/lib/api/types";
import { som } from "@/lib/format";
import { sharedTitle } from "@/lib/seo";

type Props = PageProps<"/[lang]/sale/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  return sharedTitle<Listing>(`/listings/${Number(id)}`, lang, `/sale/${Number(id)}`, (x) => ({ title: `${x.title}, ${som(x.price_uzs)}`, description: [x.size, x.city, x.description].filter(Boolean).join(", ").slice(0, 180), image: x.photos[0] }));
}

async function View({ params }: Pick<Props, "params">) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return <ListingView id={id} />;
}

export default function Page({ params }: Props) {
  return <Suspense fallback={<Loading />}><View params={params} /></Suspense>;
}
