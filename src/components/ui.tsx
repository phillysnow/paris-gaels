import clsx from "clsx";
import * as prismic from "@prismicio/client";
import { Link as PrismicNextLink } from "@/components/Link";
import type { JSXMapSerializer } from "@prismicio/react";

import { line, lineNumber, type Line } from "@/lib/lines";

/** Centred page-width wrapper with the site's side padding. */
export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
	return <div className={clsx("mx-auto w-full max-w-(--container-site) px-5 md:px-10", className)}>{children}</div>;
}

/** A Métro-style line roundel: a coloured disc with the line's number. */
export function Roundel({ value, size = "md", label }: { value: string | null | undefined; size?: "sm" | "md" | "lg"; label?: string }) {
	const l = line(value);
	return (
		<span
			className={clsx(
				"type-display inline-flex shrink-0 items-center justify-center rounded-full leading-none",
				l.bg,
				l.numeral ?? l.onBg,
				size === "sm" && "h-6 w-6 text-[0.9375rem]",
				size === "md" && "h-10 w-10 text-2xl",
				size === "lg" && "h-14 w-14 text-[2rem]",
			)}
		>
			{label ?? lineNumber[(value as Line) ?? "red"] ?? "1"}
		</span>
	);
}

/** Heading serializers: rich text heading fields render with the poster type. */
export const sectionHeading: JSXMapSerializer = {
	heading2: ({ children }) => <h2 className="type-display text-[3.25rem] md:text-7xl lg:text-8xl">{children}</h2>,
};
export const pageHeading: JSXMapSerializer = {
	heading1: ({ children }) => <h1 className="type-display text-6xl md:text-8xl lg:text-[8.5rem]">{children}</h1>,
};

/**
 * Buttons from a repeatable Link field. The first link is the primary action
 * (solid), the rest are secondary (outlined).
 */
export function Ctas({
	links,
	tone = "red",
	className,
}: {
	links: prismic.Repeatable<prismic.LinkField> | prismic.LinkField[];
	tone?: "red" | "white" | "navy";
	className?: string;
}) {
	const filled = (links as prismic.LinkField[]).filter(prismic.isFilled.link);
	if (filled.length === 0) return null;
	return (
		<div className={clsx("flex flex-wrap gap-3", className)}>
			{filled.map((link, i) => (
				<PrismicNextLink
					key={i}
					field={link}
					className={clsx(
						"inline-flex min-h-12 items-center rounded-full px-6 font-bold transition-colors",
						i === 0 && tone === "red" && "bg-pg-red text-white hover:bg-white hover:text-pg-navy",
						i === 0 && tone === "white" && "bg-white text-pg-navy hover:bg-pg-red hover:text-white",
						i === 0 && tone === "navy" && "bg-pg-navy text-white hover:bg-white hover:text-pg-navy",
						i > 0 && "border-[1.5px] border-current/40 hover:border-current",
					)}
				/>
			))}
		</div>
	);
}
