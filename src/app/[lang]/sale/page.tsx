import type { Metadata } from "next";
import { SaleView } from "@/components/sale";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/sale">): Promise<Metadata> => pageTitle(params, "nav.sale", "sale");

export default function Page() {
  return <SaleView />;
}
