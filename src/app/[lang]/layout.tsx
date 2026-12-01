import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { notFound } from "next/navigation";
import { Providers } from "@/components/providers";
import { Shell } from "@/components/shell";
import { isLocale, localePath, locales, localeTags } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import "../globals.css";

const text = Sofia_Sans({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-text" });
const sign = Sofia_Sans_Extra_Condensed({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-sign" });

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = await getMessages(lang);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100"),
    title: { default: meta.title, template: "%s | Seasonal" },
    description: meta.description,
    applicationName: "Seasonal",
    openGraph: { type: "website", siteName: "Seasonal", title: meta.title, description: meta.description, locale: localeTags[lang] },
    alternates: { languages: Object.fromEntries(locales.map((l) => [localeTags[l], localePath(l, "/")])) },
    appleWebApp: { capable: true, title: "Seasonal", statusBarStyle: "default" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#eef3f7" };

export default async function Layout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={localeTags[lang]} className={`${text.variable} ${sign.variable}`}>
      <body className="sign">
        <Providers locale={lang} messages={await getMessages(lang)}>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
