import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleView } from "@/components/articles";
import { Loading } from "@/components/ui";
import type { Article } from "@/lib/api/types";
import { sharedTitle } from "@/lib/seo";

type Props = PageProps<"/[lang]/articles/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  return sharedTitle<Article>(`/articles/${Number(id)}`, lang, `/articles/${Number(id)}`, (x) => ({ title: x.title, description: x.summary }));
}

async function View({ params }: Pick<Props, "params">) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return <ArticleView id={id} />;
}

export default function Page({ params }: Props) {
  return <Suspense fallback={<Loading />}><View params={params} /></Suspense>;
}
