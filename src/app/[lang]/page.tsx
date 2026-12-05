import { cache } from "react";
import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";
import type { Metadata } from "next";

import { Layout } from "@/components/Layout";
import { reverseLocaleLookup, urlSegmentForPrismicLang } from "@/i18n";
import { documentAlternates } from "@/lib/alternates";
import { localeLinks } from "@/lib/getLocales";
import { createClient } from "@/prismicio";
import { components } from "@/slices";

type PageProps = { params: Promise<{ lang: string }> };

const getHome = cache(async (lang: string) => {
	const prismicLang = reverseLocaleLookup(lang);
	if (!prismicLang) return null;
	return createClient()
		.getSingle("home", { lang: prismicLang })
		.catch(() => null);
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { lang } = await params;
	const page = await getHome(lang);
	if (!page) return {};

	return {
		title: { absolute: page.data.meta_title || "Paris Gaels GAA" },
		description: page.data.meta_description ?? undefined,
		openGraph: prismic.isFilled.image(page.data.meta_image) ? { images: [{ url: page.data.meta_image.url }] } : undefined,
		alternates: await documentAlternates(page, createClient(), { xDefault: "/" }),
	};
}

export default async function HomePage({ params }: PageProps) {
	const { lang } = await params;
	const page = await getHome(lang);
	if (!page) notFound();

	const client = createClient();
	const [settings, locales] = await Promise.all([
		client.getSingle("settings", { lang: page.lang }).catch(() => null),
		localeLinks(page, client),
	]);

	return (
		<Layout settings={settings} locales={locales} homeHref={`/${lang}`} overlayHeader>
			<SliceZone slices={page.data.slices} components={components} context={{ lang: page.lang }} />
		</Layout>
	);
}

export async function generateStaticParams(): Promise<{ lang: string }[]> {
	const homes = await createClient().getAllByType("home", { lang: "*" });
	return homes.flatMap((home) => {
		const lang = urlSegmentForPrismicLang(home.lang);
		return lang ? [{ lang }] : [];
	});
}
