import type { Metadata } from "next";
import { TeachView } from "@/components/learn";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/teach">): Promise<Metadata> => pageTitle(params, "teach.title", "teach");

export default function Page() {
  return <TeachView />;
}
