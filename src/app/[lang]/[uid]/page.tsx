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

type PageProps = { params: Promise<{ lang: string; uid: string }> };

const getPage = cache(async (lang: string, uid: string) => {
	const prismicLang = reverseLocaleLookup(lang);
	if (!prismicLang) return null;
	return createClient()
		.getByUID("page", uid, { lang: prismicLang })
		.catch(() => null);
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { lang, uid } = await params;
	const page = await getPage(lang, uid);
	if (!page) return {};

	return {
		title: page.data.meta_title ?? undefined,
		description: page.data.meta_description ?? undefined,
		openGraph: prismic.isFilled.image(page.data.meta_image) ? { images: [{ url: page.data.meta_image.url }] } : undefined,
		alternates: await documentAlternates(page, createClient()),
	};
}

export default async function Page({ params }: PageProps) {
	const { lang, uid } = await params;
	const page = await getPage(lang, uid);
	if (!page) notFound();

	const client = createClient();
	const [settings, locales] = await Promise.all([
		client.getSingle("settings", { lang: page.lang }).catch(() => null),
		localeLinks(page, client),
	]);

	return (
		<Layout settings={settings} locales={locales} homeHref={`/${lang}`}>
			<SliceZone slices={page.data.slices} components={components} context={{ lang: page.lang }} />
		</Layout>
	);
}

export async function generateStaticParams(): Promise<{ lang: string; uid: string }[]> {
	const pages = await createClient().getAllByType("page", { lang: "*" });
	return pages.flatMap((page) => {
		const lang = urlSegmentForPrismicLang(page.lang);
		return lang ? [{ lang, uid: page.uid }] : [];
	});
}
