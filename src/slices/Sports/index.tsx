import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, sectionHeading } from "@/components/ui";

export type SportsProps = SliceComponentProps<Content.SportsSlice>;

/** The Gaelic codes the club plays. */
export default function Sports({ slice }: SportsProps) {
	const { eyebrow, heading, sports } = slice.primary;
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-pg-deep">
			<Container className="flex flex-col gap-10 pb-20 pt-4 md:pb-28">
				{(eyebrow || prismic.isFilled.richText(heading)) && (
					<div className="flex flex-col gap-3.5">
						{eyebrow && <p className="type-eyebrow text-pg-red-soft">{eyebrow}</p>}
						<PrismicRichText field={heading} components={sectionHeading} />
					</div>
				)}
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{sports.map((sport, i) => (
						<article key={i} className="flex flex-col overflow-hidden rounded-3xl bg-pg-panel-2">
							{prismic.isFilled.image(sport.image) && (
								<PrismicNextImage field={sport.image} className="aspect-[4/3] w-full object-cover" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
							)}
							<div className="flex flex-col gap-2.5 p-6">
								<h3 className="type-display text-[2.125rem]">{sport.heading}</h3>
								<div className="leading-relaxed text-pg-mist">
									<PrismicRichText field={sport.description} />
								</div>
							</div>
						</article>
					))}
				</div>
			</Container>
		</section>
	);
}
