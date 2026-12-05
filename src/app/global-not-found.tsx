import type { Metadata } from "next";
import Link from "next/link";

import { fontVariables } from "@/app/fonts";

import "./globals.css";

export const metadata: Metadata = {
	title: "Page introuvable · Page not found · Paris Gaels GAA",
};

const linkClass =
	"rounded-full bg-pg-red px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white hover:text-pg-navy";

/**
 * Rendered for every 404. The site's root layout lives under [lang], and Next 15
 * cannot server-render a segment not-found.tsx there, so this page has its own
 * <html> and shows both languages instead of guessing the visitor's locale.
 */
export default function GlobalNotFound() {
	return (
		<html lang="fr" className={fontVariables}>
			<body className="min-h-screen bg-pg-navy font-sans text-white antialiased">
				<main className="flex min-h-screen flex-col items-center justify-center gap-12 px-4 text-center">
					<section>
						<h1 className="type-display text-6xl">Page introuvable</h1>
						<p className="mt-4 text-pg-mist">Cette page n'existe pas ou a été déplacée.</p>
						<p className="mt-8">
							<Link href="/fr" className={linkClass}>
								Retour à l'accueil
							</Link>
						</p>
					</section>
					<section lang="en-GB">
						<h2 className="type-display text-6xl">Page not found</h2>
						<p className="mt-4 text-pg-mist">This page doesn't exist or has been moved.</p>
						<p className="mt-8">
							<Link href="/en" className={linkClass}>
								Back to home
							</Link>
						</p>
					</section>
				</main>
			</body>
		</html>
	);
}
