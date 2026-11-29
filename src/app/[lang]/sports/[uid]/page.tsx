import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { documentAlternates } from "@/lib/alternates";
import { getLocales } from "@/lib/getLocales";
import { reverseLocaleLookup, urlSegmentForPrismicLang } from "@/i18n";
import { createClient } from "@/prismicio";
import { Layout } from "@/components/Layout";
import { components } from "@/slices";

type PageProps = { params: Promise<{ lang: string; uid: string }> };

const loadSport = cache(async (uid: string, lang: string) => {
  const prismicLang = reverseLocaleLookup(lang);
  if (!prismicLang) return null;
  const client = createClient();
  try {
    return await client.getByUID("sport", uid, { lang: prismicLang });
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { uid, lang } = await params;
  const page = await loadSport(uid, lang);
  if (!page) return { title: "Not found" };

  const metaImage = prismic.isFilled.image(page.data.meta_image)
    ? [{ url: page.data.meta_image.url }]
    : undefined;

  return {
    title: page.data.meta_title ?? page.data.sport_name ?? undefined,
    description: page.data.meta_description ?? page.data.description ?? undefined,
    openGraph: metaImage ? { images: metaImage } : undefined,
    alternates: await documentAlternates(page, createClient()),
  };
}

export default async function Page({ params }: PageProps) {
  const { uid, lang } = await params;
  const page = await loadSport(uid, lang);
  if (!page) notFound();

  const client = createClient();
  const prismicLang = reverseLocaleLookup(lang);

  const settings = await client
    .getSingle("site_settings", { lang: prismicLang })
    .catch(() => null);

  const allLocales = await getLocales(page, client);
  const locales = allLocales.slice(1);
  const sliceContext = { lang: prismicLang ?? page.lang };

  const bar = "bg-pg-red";

  return (
    <Layout locales={locales} settings={settings}>
      <div className="border-b border-white/10 bg-pg-royal -mt-24 px-4 pb-6 pt-24 md:-mt-[5.75rem] md:pt-[7.25rem]">
        <div className="mx-auto max-w-content">
          <div className="flex flex-wrap items-start gap-4">
            <div className={`mt-1.5 h-10 w-1.5 shrink-0 rounded-full ${bar}`} />
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-3">
                {prismic.isFilled.keyText(page.data.sport_name) ? (
                  <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
                    {page.data.sport_name}
                  </h1>
                ) : null}
                {prismic.isFilled.keyText(page.data.category_badge) ? (
                  <span className="rounded bg-white/10 px-2.5 py-1 text-sm font-medium text-white ring-1 ring-white/20">
                    {page.data.category_badge}
                  </span>
                ) : null}
              </div>
              {prismic.isFilled.keyText(page.data.description) ? (
                <p className="max-w-2xl text-lg leading-relaxed text-white/80">
                  {page.data.description}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <SliceZone slices={page.data.slices} components={components} context={sliceContext} />
    </Layout>
  );
}

export async function generateStaticParams(): Promise<{ lang: string; uid: string }[]> {
  const client = createClient();
  const sports = await client.getAllByType("sport", { lang: "*" });

  return sports
    .map((sport) => {
      const lang = urlSegmentForPrismicLang(sport.lang);
      if (!lang) return null;
      return { uid: sport.uid, lang };
    })
    .filter((item): item is { lang: string; uid: string } => item !== null);
}
