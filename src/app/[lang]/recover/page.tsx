import type { Metadata } from "next";
import { RecoverView } from "@/components/auth";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/recover">): Promise<Metadata> => pageTitle(params, "auth.recover", "recover");

export default function Page() {
  return <RecoverView />;
}
