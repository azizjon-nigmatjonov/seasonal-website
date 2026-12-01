import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InstructorView } from "@/components/learn";
import { Loading } from "@/components/ui";
import type { Instructor } from "@/lib/api/types";
import { som } from "@/lib/format";
import { sharedTitle } from "@/lib/seo";

type Props = PageProps<"/[lang]/learn/instructors/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  return sharedTitle<Instructor>(`/instructors/${Number(id)}`, lang, `/learn/instructors/${Number(id)}`, (x) => ({ title: x.name, description: x.bio.slice(0, 180) || `${som(x.hourly_uzs)} / h`, image: x.photo }));
}

async function View({ params }: Pick<Props, "params">) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return <InstructorView id={id} />;
}

export default function Page({ params }: Props) {
  return <Suspense fallback={<Loading />}><View params={params} /></Suspense>;
}
