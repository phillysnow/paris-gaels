import type * as prismic from "@prismicio/client";
import type { LocaleLink } from "@/components/Layout";
import { hreflangForPrismicLang, rewriteLocaleInPath, urlSegmentForPrismicLang } from "@/i18n";

type LocaleDoc = prismic.PrismicDocument & { lang_name: string };

export async function getLocales(
  doc: prismic.PrismicDocument,
  client: prismic.Client,
): Promise<LocaleDoc[]> {
  const [repository, altDocs] = await Promise.all([
    client.getRepository(),
    doc.alternate_languages.length > 0
      ? client.getAllByIDs(
          doc.alternate_languages.map((altLang) => altLang.id),
          {
            lang: "*",
            fetch: `${doc.type}.__nonexistent-field__`,
          },
        )
      : Promise.resolve([]),
  ]);

  return [doc, ...altDocs].map((d) => {
    return {
      ...d,
      url: d.url ? rewriteLocaleInPath(d.url) : d.url,
      lang_name: repository.languages.find((lang) => lang.id === d.lang)!.name.split(" - ")[0],
    };
  });
}

/** Links to the same document in the repository's other languages, for the header switcher. */
export async function localeLinks(
  doc: prismic.PrismicDocument,
  client: prismic.Client,
): Promise<LocaleLink[]> {
  const all = await getLocales(doc, client);
  return all.slice(1).flatMap((d) => {
    const segment = urlSegmentForPrismicLang(d.lang);
    if (!segment || !d.url) return [];
    return [{ lang: d.lang, segment, hreflang: hreflangForPrismicLang(d.lang), name: d.lang_name, url: d.url }];
  });
}
