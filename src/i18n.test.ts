import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";

import {
	createLocaleRedirect,
	hreflangForPrismicLang,
	htmlLangForSegment,
	pathnameHasLocale,
	prismicDocumentHrefForApp,
	prismicLocaleForQuery,
	redirectLegacyLocalePrefix,
	reverseLocaleLookup,
	rewriteLocaleInPath,
	urlSegmentForPrismicLang,
} from "./i18n";

const request = (path: string, acceptLanguage?: string) =>
	new NextRequest(new URL(path, "https://example.com"), {
		headers: acceptLanguage ? { "accept-language": acceptLanguage } : {},
	});

describe("locale mapping", () => {
	it("maps Prismic locales to URL segments and back", () => {
		expect(urlSegmentForPrismicLang("en-gb")).toBe("en");
		expect(urlSegmentForPrismicLang("fr-fr")).toBe("fr");
		expect(urlSegmentForPrismicLang("de-de")).toBeUndefined();
		expect(reverseLocaleLookup("EN")).toBe("en-gb");
		expect(reverseLocaleLookup("fr")).toBe("fr-fr");
		expect(reverseLocaleLookup(undefined)).toBeUndefined();
	});

	it("accepts either form when querying Prismic", () => {
		expect(prismicLocaleForQuery("fr-fr")).toBe("fr-fr");
		expect(prismicLocaleForQuery("en")).toBe("en-gb");
		expect(prismicLocaleForQuery("")).toBeUndefined();
		expect(prismicLocaleForQuery("xx")).toBeUndefined();
	});

	it("builds BCP 47 tags for hreflang and <html lang>", () => {
		expect(hreflangForPrismicLang("en-gb")).toBe("en-GB");
		expect(hreflangForPrismicLang("fr")).toBe("fr");
		expect(htmlLangForSegment("en")).toBe("en-GB");
		expect(htmlLangForSegment("fr")).toBe("fr-FR");
		expect(htmlLangForSegment(undefined)).toBe("fr-FR");
	});
});

describe("rewriteLocaleInPath", () => {
	it("swaps the Prismic locale prefix for the URL segment", () => {
		expect(rewriteLocaleInPath("/en-gb/some-article")).toBe("/en/some-article");
		expect(rewriteLocaleInPath("/fr-fr")).toBe("/fr");
		expect(rewriteLocaleInPath("https://x.com/fr-fr/sports/hurling")).toBe(
			"https://x.com/fr/sports/hurling",
		);
	});

	it("leaves other paths alone", () => {
		expect(rewriteLocaleInPath("/en/already")).toBe("/en/already");
		expect(rewriteLocaleInPath("/en-gbx/nope")).toBe("/en-gbx/nope");
	});

	it("falls back to # for missing document URLs", () => {
		expect(prismicDocumentHrefForApp(null)).toBe("#");
		expect(prismicDocumentHrefForApp("/en-gb/news")).toBe("/en/news");
	});
});

describe("middleware helpers", () => {
	it("detects a locale segment", () => {
		expect(pathnameHasLocale(request("/en/news"))).toBe(true);
		expect(pathnameHasLocale(request("/FR"))).toBe(true);
		expect(pathnameHasLocale(request("/news"))).toBe(false);
		expect(pathnameHasLocale(request("/"))).toBe(false);
	});

	it("308-redirects legacy Prismic locale prefixes", () => {
		const res = redirectLegacyLocalePrefix(request("/en-gb/some-article"));
		expect(res?.status).toBe(308);
		expect(res?.headers.get("location")).toBe("https://example.com/en/some-article");
		expect(redirectLegacyLocalePrefix(request("/en/some-article"))).toBeNull();
	});

	it("redirects to the best locale from Accept-Language", () => {
		const fr = createLocaleRedirect(request("/news", "fr-FR,fr;q=0.9"));
		expect(fr.headers.get("location")).toBe("https://example.com/fr/news");
		const en = createLocaleRedirect(request("/", "en-US,en;q=0.9"));
		expect(en.headers.get("location")).toBe("https://example.com/en");
	});

	it("drops broken /undefined segments", () => {
		const res = createLocaleRedirect(request("/undefined/undefined/news", "en"));
		expect(res.headers.get("location")).toBe("https://example.com/en/news");
	});
});
