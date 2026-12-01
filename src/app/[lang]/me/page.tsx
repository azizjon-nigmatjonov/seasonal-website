import type { Metadata } from "next";
import { MeView } from "@/components/me";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/me">): Promise<Metadata> => pageTitle(params, "me.title", "me");

export default function Page() {
  return <MeView />;
}
