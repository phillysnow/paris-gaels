import type { LinkResolverFunction } from "@prismicio/client";

/**
 * Prismic locale code → URL segment. Kept free of server-only imports so client
 * components can resolve links too.
 */
export const LOCALES: Record<string, string> = {
  "en-gb": "en",
  "fr-fr": "fr",
};

export function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function rewriteLocaleInPath(path: string): string {
  if (!path || typeof path !== "string") return path;
  try {
    if (/^https?:\/\//i.test(path)) {
      const u = new URL(path);
      u.pathname = rewriteLocalePathname(u.pathname);
      return u.toString();
    }
    return rewriteLocalePathname(path);
  } catch {
    return path;
  }
}

function rewriteLocalePathname(pathname: string): string {
  for (const [prismicLang, segment] of Object.entries(LOCALES)) {
    const re = new RegExp(`^/${escapeRegExp(prismicLang)}(?=/|$)`, "i");
    if (re.test(pathname)) {
      return pathname.replace(re, `/${segment}`);
    }
  }
  return pathname;
}

/**
 * Prismic's route resolver builds document URLs with the Prismic locale code
 * (/en-gb/play). The site's URLs use the short segment (/en/play).
 */
export const linkResolver: LinkResolverFunction = (doc) => (doc.url ? rewriteLocaleInPath(doc.url) : "/");
