import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Signpost } from "@/designs/signpost/signpost";

const sans = Sofia_Sans({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-text" });
const sign = Sofia_Sans_Extra_Condensed({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-sign",
});

export const metadata: Metadata = { title: "Design A: Signpost" };

export default function Page() {
  return (
    <div className={`${sans.variable} ${sign.variable}`}>
      <Signpost />
    </div>
  );
}
