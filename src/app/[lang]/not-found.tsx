"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

const copy = {
	fr: {
		title: "Page introuvable",
		body: "Cette page n'existe pas ou a été déplacée.",
		cta: "Retour à l'accueil",
	},
	en: {
		title: "Page not found",
		body: "This page doesn't exist or has been moved.",
		cta: "Back to home",
	},
} as const;

export default function NotFound() {
	const params = useParams<{ lang?: string }>();
	const lang = params?.lang === "en" ? "en" : "fr";
	const t = copy[lang];

	return (
		<div className="flex min-h-screen flex-col items-center justify-center bg-pg-navy px-4 text-center">
			<h1 className="type-display text-6xl">{t.title}</h1>
			<p className="mt-4 text-pg-mist">{t.body}</p>
			<p className="mt-8">
				<Link
					href={`/${lang}`}
					className="rounded-full bg-pg-red px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white hover:text-pg-navy"
				>
					{t.cta}
				</Link>
			</p>
		</div>
	);
}
