import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, Ctas, sectionHeading } from "@/components/ui";

export type PackagesProps = SliceComponentProps<Content.PackagesSlice>;

/** Sponsorship tiers, from front of shirt to supporter. */
export default function Packages({ slice }: PackagesProps) {
	const { eyebrow, heading, description, packages, cta } = slice.primary;
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-pg-deep">
			<Container className="flex flex-col gap-12 py-20 md:py-28">
				<div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
					<div className="flex flex-col gap-3.5 md:max-w-3xl">
						{eyebrow && <p className="type-display text-[1.375rem] font-bold text-pg-gold">{eyebrow}</p>}
						<PrismicRichText field={heading} components={sectionHeading} />
					</div>
					<div className="text-[1.0625rem] leading-relaxed text-pg-mist md:max-w-sm">
						<PrismicRichText field={description} />
					</div>
				</div>
				<div className="grid gap-4 md:grid-cols-3">
					{packages.map((pkg, i) => (
						<article key={i} className="flex flex-col gap-3 rounded-3xl bg-pg-panel-2 p-7">
							{pkg.eyebrow && <p className="type-eyebrow text-pg-gold">{pkg.eyebrow}</p>}
							<h3 className="type-display text-4xl">{pkg.heading}</h3>
							<div className="leading-relaxed text-pg-mist">
								<PrismicRichText field={pkg.description} />
							</div>
							{pkg.price && <p className="mt-auto pt-2 text-lg font-bold text-white">{pkg.price}</p>}
						</article>
					))}
				</div>
				<Ctas links={cta} />
			</Container>
		</section>
	);
}
