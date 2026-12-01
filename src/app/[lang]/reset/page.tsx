import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetView } from "@/components/auth";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/reset">): Promise<Metadata> => pageTitle(params, "auth.recover", "reset");

export default function Page() {
  return <Suspense><ResetView /></Suspense>;
}
