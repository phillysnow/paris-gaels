import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, Ctas, Roundel, pageHeading } from "@/components/ui";
import { line } from "@/lib/lines";

export type PageHeroProps = SliceComponentProps<Content.PageHeroSlice>;

/** Opening section of an audience page, coloured by its Métro line. */
export default function PageHero({ slice }: PageHeroProps) {
	const { eyebrow, heading, description, cta, image } = slice.primary;
	const l = line(slice.primary.line);
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="relative overflow-hidden bg-pg-navy">
			<div aria-hidden className={`h-2.5 ${l.bg}`} />
			<Container className="flex flex-col gap-12 py-16 md:flex-row md:items-center md:py-24">
				<div className="flex flex-col gap-6 md:flex-[1.3]">
					<p className="flex items-center gap-3">
						<Roundel value={slice.primary.line} />
						{eyebrow && <span className={`type-eyebrow ${l.text}`}>{eyebrow}</span>}
					</p>
					<PrismicRichText field={heading} components={pageHeading} />
					<div className="max-w-2xl text-lg leading-relaxed text-pg-mist md:text-xl">
						<PrismicRichText field={description} />
					</div>
					<Ctas links={cta} />
				</div>
				{prismic.isFilled.image(image) && (
					<div className="md:flex-1">
						<PrismicNextImage field={image} className="aspect-[4/5] w-full rounded-3xl object-cover" sizes="(min-width: 768px) 40vw, 100vw" priority />
					</div>
				)}
			</Container>
		</section>
	);
}
