import type { NextRequest } from "next/server";
import {
  createLocaleRedirect,
  pathnameHasLocale,
  redirectLegacyLocalePrefix,
} from "@/i18n";

export async function middleware(request: NextRequest): Promise<Response | undefined> {
  const legacy = redirectLegacyLocalePrefix(request);
  if (legacy) return legacy;

  if (!pathnameHasLocale(request)) {
    return createLocaleRedirect(request);
  }
}

export const config = {
  // Skip Next internals, API routes, the slice simulator, and any file with an extension (favicons, images, robots.txt…).
  matcher: ["/((?!_next|api|slice-simulator|.*\\..*).*)"],
};
