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
		<div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center">
			<h1 className="font-display text-3xl font-bold text-pg-royal">{t.title}</h1>
			<p className="mt-4 text-pg-royal/70">{t.body}</p>
			<p className="mt-8">
				<Link
					href={`/${lang}`}
					className="rounded-md bg-pg-red px-5 py-2.5 font-display text-sm font-bold text-white shadow-md shadow-pg-red/25 transition hover:bg-red-600"
				>
					{t.cta}
				</Link>
			</p>
		</div>
	);
}
