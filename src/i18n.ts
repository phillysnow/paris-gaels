import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import type { NextRequest } from "next/server";

import { LOCALES, escapeRegExp, rewriteLocaleInPath } from "./lib/locales";

export { rewriteLocaleInPath };

export function urlSegmentForPrismicLang(prismicLang: string): string | undefined {
  return LOCALES[prismicLang];
}

export function prismicDocumentHrefForApp(url: string | null | undefined): string {
  if (!url || typeof url !== "string") return "#";
  const rewritten = rewriteLocaleInPath(url);
  if (!rewritten || typeof rewritten !== "string") return "#";
  return rewritten;
}

export function redirectLegacyLocalePrefix(request: NextRequest): Response | null {
  const pathname = request.nextUrl.pathname;
  const first = pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  if (!first) return null;

  for (const prismicLang of Object.keys(LOCALES)) {
    if (prismicLang.toLowerCase() !== first) continue;
    const segment = LOCALES[prismicLang];
    if (segment === prismicLang) continue;
    request.nextUrl.pathname = pathname.replace(
      new RegExp(`^/${escapeRegExp(prismicLang)}(?=/|$)`, "i"),
      `/${segment}`,
    );
    return Response.redirect(request.nextUrl, 308);
  }
  return null;
}

function stripBrokenUndefinedSegments(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  while (segments[0] === "undefined") {
    segments.shift();
  }
  return segments.length ? `/${segments.join("/")}` : "/";
}

function defaultLocaleSegment(): string {
  const firstKey = Object.keys(LOCALES)[0];
  return LOCALES[firstKey];
}

export function createLocaleRedirect(request: NextRequest): Response {
  const headers = {
    "accept-language": request.headers.get("accept-language") ?? undefined,
  };
  const languages = new Negotiator({ headers }).languages();
  const localeKeys = Object.keys(LOCALES);

  let matchedKey = localeKeys[0];
  try {
    // match() returns canonical casing ("fr-FR"), but LOCALES keys are lowercase.
    matchedKey = match(languages, localeKeys, localeKeys[0]).toLowerCase();
  } catch {
    matchedKey = localeKeys[0];
  }

  const prefix = LOCALES[matchedKey];
  const safePrefix =
    typeof prefix === "string" && prefix.length > 0 ? prefix : defaultLocaleSegment();

  const cleaned = stripBrokenUndefinedSegments(request.nextUrl.pathname);
  request.nextUrl.pathname = `/${safePrefix}${cleaned === "/" ? "" : cleaned}`;
  if (request.nextUrl.pathname === "") request.nextUrl.pathname = "/";

  return Response.redirect(request.nextUrl);
}

export function pathnameHasLocale(request: NextRequest): boolean {
  const first = request.nextUrl.pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  if (!first) return false;
  return Object.values(LOCALES).some((segment) => segment.toLowerCase() === first);
}

export function reverseLocaleLookup(locale: string | null | undefined): string | undefined {
  if (!locale) return undefined;
  const normalized = String(locale).toLowerCase();
  for (const key in LOCALES) {
    if (LOCALES[key].toLowerCase() === normalized) {
      return key;
    }
  }
}

export function prismicLocaleForQuery(raw: string | null | undefined): string | undefined {
  if (raw == null || raw === "") return undefined;
  if (Object.hasOwn(LOCALES, raw)) return raw;
  return reverseLocaleLookup(String(raw).toLowerCase());
}

/** BCP 47 tag for hreflang / <html lang>, e.g. "en-gb" -> "en-GB". */
export function hreflangForPrismicLang(prismicLang: string): string {
  const [language, region] = prismicLang.split("-");
  return region ? `${language.toLowerCase()}-${region.toUpperCase()}` : language.toLowerCase();
}

/** <html lang> value for a URL locale segment ("en" -> "en-GB"); falls back to French. */
export function htmlLangForSegment(segment: string | undefined): string {
  const prismicLang = reverseLocaleLookup(segment) ?? "fr-fr";
  return hreflangForPrismicLang(prismicLang);
}
