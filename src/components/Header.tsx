import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { Link as PrismicNextLink } from "@/components/Link";

import type { LocaleLink } from "./Layout";

type HeaderProps = {
	settings: Content.SettingsDocument | null;
	locales: LocaleLink[];
	homeHref: string;
	/** On the homepage the header floats over the game. */
	overlay?: boolean;
};

export function Header({ settings, locales, homeHref, overlay = false }: HeaderProps) {
	const data = settings?.data;
	const siteName = data?.site_name || "Paris Gaels";

	return (
		<header
			className={clsx(
				"z-30 w-full",
				overlay ? "pointer-events-none absolute inset-x-0 top-0" : "relative border-b border-pg-rule bg-pg-navy",
			)}
		>
			<div className="mx-auto flex max-w-(--container-site) flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 md:px-10 md:py-5">
				<Link href={homeHref} className="pointer-events-auto flex items-center gap-3 text-white">
					<Image src="/crest.png" alt="" width={46} height={46} priority className="h-10 w-10 md:h-12 md:w-12" />
					<span className="type-display text-2xl md:text-[1.75rem]">{siteName}</span>
				</Link>
				<nav aria-label="Main" className="pointer-events-auto flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
					{data?.navigation.filter(prismic.isFilled.link).map((link) => (
						<PrismicNextLink key={link.key ?? link.text} field={link} className="text-white transition-colors hover:text-pg-red-soft" />
					))}
					{overlay && prismic.isFilled.link(data?.skip_link) && (
						<PrismicNextLink field={data.skip_link} className="hidden text-pg-mist-2 transition-colors hover:text-white sm:inline" />
					)}
					{locales.map((locale) => (
						<Link
							key={locale.lang}
							href={locale.url}
							hrefLang={locale.hreflang}
							lang={locale.hreflang}
							className="rounded-full border border-pg-rule-2 px-3 py-1 text-xs font-bold uppercase tracking-wider text-pg-mist transition-colors hover:border-white hover:text-white"
						>
							<span className="sr-only">{locale.name}</span>
							<span aria-hidden>{locale.segment}</span>
						</Link>
					))}
				</nav>
			</div>
		</header>
	);
}
