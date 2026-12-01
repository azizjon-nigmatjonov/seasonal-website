import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyView } from "@/components/auth";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/verify">): Promise<Metadata> => pageTitle(params, "me.email", "verify");

export default function Page() {
  return <Suspense><VerifyView /></Suspense>;
}
