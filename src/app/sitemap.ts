import type { MetadataRoute } from "next";
import * as prismic from "@prismicio/client";

import { hreflangForPrismicLang, rewriteLocaleInPath } from "@/i18n";
import { siteUrl } from "@/lib/siteUrl";
import { createClient } from "@/prismicio";

type Entry = MetadataRoute.Sitemap[number];

const absolute = (path: string) => new URL(path, siteUrl).toString();

/** One sitemap entry per routable document, with hreflang links to its translations. */
function documentEntries(docs: prismic.PrismicDocument[]): Entry[] {
	const byId = new Map(docs.map((d) => [d.id, d]));

	return docs.flatMap((doc) => {
		if (!doc.url) return [];
		const languages: Record<string, string> = {};
		for (const d of [doc, ...doc.alternate_languages.map((alt) => byId.get(alt.id))]) {
			if (d?.url) languages[hreflangForPrismicLang(d.lang)] = absolute(rewriteLocaleInPath(d.url));
		}
		return [
			{
				url: absolute(rewriteLocaleInPath(doc.url)),
				lastModified: new Date(doc.last_publication_date),
				alternates: { languages },
			},
		];
	});
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const client = createClient();
	const all = await client.dangerouslyGetAll({
		filters: [prismic.filter.any("document.type", ["landing_page", "article", "sport"])],
		lang: "*",
	});
	// Only the homepage landing page is routed; the other landing pages were retired.
	const homes = all.filter((d) => d.type === "landing_page" && d.uid === "home");
	const docs = all.filter((d) => d.type !== "landing_page");

	const newsLanguages = {
		"en-GB": absolute("/en/news"),
		"fr-FR": absolute("/fr/news"),
	};
	const news: Entry[] = Object.values(newsLanguages).map((url) => ({
		url,
		alternates: { languages: newsLanguages },
	}));

	return [...documentEntries(homes), ...news, ...documentEntries(docs)];
}
