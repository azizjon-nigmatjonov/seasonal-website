import type { Metadata } from "next";
import { Dela_Gothic_One, Geologica } from "next/font/google";
import { Mosaic } from "@/designs/mosaic/mosaic";

const text = Geologica({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-text" });
const display = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-display",
});

export const metadata: Metadata = { title: "Design C: Mosaic" };

export default function Page() {
  return (
    <div className={`${text.variable} ${display.variable}`}>
      <Mosaic />
    </div>
  );
}
