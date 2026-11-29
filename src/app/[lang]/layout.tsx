import { PrismicPreview } from "@prismicio/next";
import type { Metadata } from "next";

import { fontVariables } from "@/app/fonts";
import { htmlLangForSegment } from "@/i18n";
import { siteUrl } from "@/lib/siteUrl";
import { repositoryName } from "@/prismicio";

import "../globals.css";

export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: {
		default: "Paris Gaels GAA",
		template: "%s · Paris Gaels GAA",
	},
	icons: {
		icon: [
			{ url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
			{ url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
		],
		apple: "/apple-icon.png",
	},
};

type RootLayoutProps = {
	children: React.ReactNode;
	params: Promise<{ lang: string }>;
};

export default async function RootLayout({ children, params }: RootLayoutProps) {
	const { lang } = await params;

	return (
		<html lang={htmlLangForSegment(lang)} className={fontVariables}>
			<body className="min-h-screen bg-white font-sans text-pg-royal antialiased">
				<PrismicPreview repositoryName={repositoryName} />
				{children}
			</body>
		</html>
	);
}
