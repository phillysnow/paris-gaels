import { Montserrat, Source_Sans_3 } from "next/font/google";
import { PrismicPreview } from "@prismicio/next";
import type { Metadata } from "next";

import { repositoryName } from "@/prismicio";

import "./globals.css";

const display = Montserrat({
	subsets: ["latin"],
	variable: "--font-display",
	weight: ["600", "700", "800"],
});

const sans = Source_Sans_3({
	subsets: ["latin"],
	variable: "--font-sans",
	weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="fr" className={`${display.variable} ${sans.variable}`}>
			<body className="min-h-screen bg-pg-warm font-sans text-pg-ink antialiased">
				<PrismicPreview repositoryName={repositoryName} />
				{children}
			</body>
		</html>
	);
}
