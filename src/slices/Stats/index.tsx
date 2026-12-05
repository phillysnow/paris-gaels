import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, sectionHeading } from "@/components/ui";

export type StatsProps = SliceComponentProps<Content.StatsSlice>;

/** The club in numbers. */
export default function Stats({ slice }: StatsProps) {
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="border-y border-pg-rule bg-pg-navy">
			<Container className="flex flex-col gap-10 py-14 md:py-16">
				{prismic.isFilled.richText(slice.primary.heading) && <PrismicRichText field={slice.primary.heading} components={sectionHeading} />}
				<dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
					{slice.primary.stats.map((stat, i) => (
						<div key={i} className="flex flex-col-reverse gap-1">
							<dt className="text-sm text-pg-mist-2">{stat.label}</dt>
							<dd className="type-display text-6xl text-pg-gold">{stat.value}</dd>
						</div>
					))}
				</dl>
			</Container>
		</section>
	);
}
