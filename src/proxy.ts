import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, defaultLocale, isLocale, splitLocale } from "@/lib/i18n/config";

const BACKEND_URL = (process.env.BACKEND_URL ?? "http://127.0.0.1:8420").replace(/\/$/, "");

/**
 * The browser's API calls, passed to the gateway with the edge token and the
 * visitor's address. Headers a visitor sends under these names are replaced.
 */
function toBackend(req: NextRequest) {
  const headers = new Headers(req.headers);
  for (const name of ["x-edge-token", "x-edge-client-ip", "x-agent-token", "x-client-ip", "x-device-id"]) headers.delete(name);
  const token = process.env.EDGE_TOKEN;
  // Vercel sets this one itself. Elsewhere the gateway reads X-Forwarded-For.
  const ip = process.env.VERCEL ? req.headers.get("x-real-ip") : null;
  if (token) headers.set("x-edge-token", token);
  if (token && ip) headers.set("x-edge-client-ip", ip);
  return NextResponse.rewrite(new URL(`${BACKEND_URL}${req.nextUrl.pathname}${req.nextUrl.search}`), { request: { headers } });
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/api/")) return toBackend(req);

  // Each page has one address: /uz/sale is /sale.
  if (pathname === `/${defaultLocale}` || pathname.startsWith(`/${defaultLocale}/`)) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }

  const { locale } = splitLocale(pathname);
  let res = NextResponse.next();
  if (locale === defaultLocale) {
    const url = req.nextUrl.clone();
    url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
    res = NextResponse.rewrite(url);
  }
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  if (!isLocale(saved) || saved !== locale) {
    res.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return res;
}

export const config = {
  // The API, and every page: not Next's own files, the design previews, or anything with an extension.
  matcher: ["/api/:path*", "/((?!api|_next|designs|.*\\..*).*)"],
};
