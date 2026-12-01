import type { Metadata } from "next";
import { Commissioner } from "next/font/google";
import { LineMap } from "@/designs/linemap/linemap";

const sans = Commissioner({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-text" });

export const metadata: Metadata = { title: "Design B: Line map" };

export default function Page() {
  return (
    <div className={sans.variable}>
      <LineMap />
    </div>
  );
}
