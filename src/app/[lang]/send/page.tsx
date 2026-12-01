import type { Metadata } from "next";
import { SendView } from "@/components/send";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/send">): Promise<Metadata> => pageTitle(params, "nav.send", "send");

export default function Page() {
  return <SendView />;
}
