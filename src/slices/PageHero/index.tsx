import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import type { JSXMapSerializer, SliceComponentProps } from "@prismicio/react";

import { JerseyViewer } from "@/components/jersey/JerseyViewer";
import { jerseyLabels } from "@/components/jersey/labels";
import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, Ctas, Roundel, pageHeading } from "@/components/ui";
import { line } from "@/lib/lines";

export type PageHeroProps = SliceComponentProps<Content.PageHeroSlice, { lang?: string }>;

const shirtHeading: JSXMapSerializer = {
	heading1: ({ children }) => <h1 className="type-display text-6xl md:text-7xl xl:text-8xl">{children}</h1>,
};

/**
 * Opening section of an audience page, coloured by its Métro line. Beside the
 * words: a photo, or (the Shirt variation, for the Sponsor page) the club
 * shirt in 3D for visitors to try their logo on.
 */
export default function PageHero({ slice, context }: PageHeroProps) {
	const { eyebrow, heading, description, cta } = slice.primary;
	const l = line(slice.primary.line);
	const shirt = slice.variation === "jersey";
	const words = (
		<div className="flex flex-col gap-6">
			<p className="flex items-center gap-3">
				<Roundel value={slice.primary.line} />
				{eyebrow && <span className={`type-eyebrow ${l.text}`}>{eyebrow}</span>}
			</p>
			{/* Beside the shirt the heading is a size smaller, so the logo controls stay in the first screen. */}
			<PrismicRichText field={heading} components={shirt ? shirtHeading : pageHeading} />
			<div className="max-w-2xl text-lg leading-relaxed text-pg-mist md:text-xl">
				<PrismicRichText field={description} />
			</div>
			{!shirt && <Ctas links={cta} />}
		</div>
	);
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="relative overflow-hidden bg-pg-navy">
			<div aria-hidden className={`h-2.5 ${l.bg}`} />
			{slice.variation === "jersey" ? (
				<Container className="py-16 md:py-20">
					<JerseyViewer labels={jerseyLabels(slice.primary, context?.lang)} actions={<Ctas links={cta} />}>
						{words}
					</JerseyViewer>
				</Container>
			) : (
				<Container className="flex flex-col gap-12 py-16 md:flex-row md:items-center md:py-24">
					<div className="md:flex-[1.3]">{words}</div>
					{prismic.isFilled.image(slice.primary.image) && (
						<div className="md:flex-1">
							<PrismicNextImage field={slice.primary.image} className="aspect-[4/5] w-full rounded-3xl object-cover" sizes="(min-width: 768px) 40vw, 100vw" priority />
						</div>
					)}
				</Container>
			)}
		</section>
	);
}
