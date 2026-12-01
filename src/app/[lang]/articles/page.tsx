import type { Metadata } from "next";
import { ArticlesView } from "@/components/articles";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/articles">): Promise<Metadata> => pageTitle(params, "nav.articles", "articles");

export default function Page() {
  return <ArticlesView />;
}
