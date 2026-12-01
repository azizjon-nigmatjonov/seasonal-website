import type { Metadata } from "next";
import { SellView } from "@/components/sale";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/sale/new">): Promise<Metadata> => pageTitle(params, "sell.title", "sale/new");

export default function Page() {
  return <SellView />;
}
