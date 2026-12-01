import type { Metadata } from "next";
import { JoinView } from "@/components/auth";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/join">): Promise<Metadata> => pageTitle(params, "auth.join", "join");

export default function Page() {
  return <JoinView />;
}
