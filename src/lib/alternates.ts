import type * as prismic from "@prismicio/client";
import type { Metadata } from "next";

import { getLocales } from "@/lib/getLocales";
import { hreflangForPrismicLang, reverseLocaleLookup } from "@/i18n";

type Alternates = NonNullable<Metadata["alternates"]>;

/** Canonical + hreflang links for a Prismic document and its translations. */
export async function documentAlternates(
	doc: prismic.PrismicDocument,
	client: prismic.Client,
	options: { xDefault?: string } = {},
): Promise<Alternates> {
	const locales = await getLocales(doc, client);
	const languages: Record<string, string> = {};
	for (const d of locales) {
		if (d.url) languages[hreflangForPrismicLang(d.lang)] = d.url;
	}
	if (options.xDefault) languages["x-default"] = options.xDefault;

	return { canonical: locales[0]?.url ?? undefined, languages };
}

/** Canonical + hreflang links for a non-document route that exists in every locale, e.g. /news. */
export function routeAlternates(lang: string, pathAfterLang: string): Alternates {
	const languages: Record<string, string> = {};
	for (const segment of ["en", "fr"]) {
		const prismicLang = reverseLocaleLookup(segment);
		if (prismicLang) languages[hreflangForPrismicLang(prismicLang)] = `/${segment}${pathAfterLang}`;
	}
	return { canonical: `/${lang}${pathAfterLang}`, languages };
}
