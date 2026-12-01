import type { Metadata } from "next";
import { OwnerView } from "@/components/me";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/owner">): Promise<Metadata> => pageTitle(params, "owner.title", "owner");

export default function Page() {
  return <OwnerView />;
}
