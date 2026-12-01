import type { Metadata } from "next";
import { LoginView } from "@/components/auth";
import { pageTitle } from "@/lib/seo";

export const generateMetadata = ({ params }: PageProps<"/[lang]/login">): Promise<Metadata> => pageTitle(params, "auth.login", "login");

export default function Page() {
  return <LoginView />;
}
