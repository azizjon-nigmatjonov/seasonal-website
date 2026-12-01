import type { Metadata } from "next";
import { AskView } from "@/components/ask";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/ask">): Promise<Metadata> => pageTitle(params, "ask.title", "ask");

export default function Page() {
  return <AskView />;
}
