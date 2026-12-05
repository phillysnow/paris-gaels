import type { Content } from "@prismicio/client";

import { Footer } from "./Footer";
import { Header } from "./Header";

export type LocaleLink = {
	lang: string;
	/** URL segment, e.g. "fr". */
	segment: string;
	/** BCP 47 tag, e.g. "fr-FR". */
	hreflang: string;
	/** Language name from the Prismic repository, e.g. "French". */
	name: string;
	url: string;
};

type LayoutProps = {
	settings: Content.SettingsDocument | null;
	/** Links to this page in the other languages. */
	locales: LocaleLink[];
	homeHref: string;
	overlayHeader?: boolean;
	children: React.ReactNode;
};

export function Layout({ settings, locales, homeHref, overlayHeader = false, children }: LayoutProps) {
	return (
		<>
			<Header settings={settings} locales={locales} homeHref={homeHref} overlay={overlayHeader} />
			<main className={overlayHeader ? "relative" : undefined}>{children}</main>
			<Footer settings={settings} />
		</>
	);
}
