import type { Metadata } from "next";
import { LearnView } from "@/components/learn";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/learn">): Promise<Metadata> => pageTitle(params, "nav.learn", "learn");

export default function Page() {
  return <LearnView />;
}
