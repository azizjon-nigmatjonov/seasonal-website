import type { MetadataRoute } from "next";
import { localePath, locales } from "@/lib/i18n/config";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/trips", "/articles", "/learn", "/sale", "/send", "/ask"].flatMap((p) => locales.map((l) => ({ url: SITE + localePath(l, p) })));
}
