import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, Ctas, sectionHeading } from "@/components/ui";

export type PitchSpecProps = SliceComponentProps<Content.PitchSpecSlice>;

/** What the club needs from a pitch, for mairies and sports associations. */
export default function PitchSpec({ slice }: PitchSpecProps) {
	const { eyebrow, heading, description, specs, cta } = slice.primary;
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-pg-deep">
			<Container className="flex flex-col gap-14 py-20 md:flex-row md:items-center md:py-28">
				<div className="flex flex-col gap-5 md:flex-1">
					{eyebrow && <p className="type-display text-[1.375rem] font-bold text-[#4fd08a]">{eyebrow}</p>}
					<PrismicRichText field={heading} components={sectionHeading} />
					<div className="text-[1.0625rem] leading-relaxed text-pg-mist">
						<PrismicRichText field={description} />
					</div>
					<Ctas links={cta} tone="white" />
				</div>
				<div className="flex flex-col gap-6 rounded-3xl bg-[#0E5A35] p-7 md:flex-1 md:p-8">
					<div aria-hidden className="relative h-48 rounded-sm border-2 border-white/80 md:h-56">
						<div className="absolute inset-y-0 left-1/2 border-l-2 border-white/80" />
						<div className="absolute inset-y-0 left-[14%] border-l-2 border-dashed border-white/50" />
						<div className="absolute inset-y-0 right-[14%] border-l-2 border-dashed border-white/50" />
						<div className="absolute -left-0.5 top-1/2 h-16 w-2 -translate-y-1/2 bg-white" />
						<div className="absolute -right-0.5 top-1/2 h-16 w-2 -translate-y-1/2 bg-white" />
					</div>
					<dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
						{specs.map((spec, i) => (
							<div key={i}>
								<dt className="text-sm text-[#B9E3C9]">{spec.label}</dt>
								<dd className="mt-1 font-bold">{spec.value}</dd>
							</div>
						))}
					</dl>
				</div>
			</Container>
		</section>
	);
}
