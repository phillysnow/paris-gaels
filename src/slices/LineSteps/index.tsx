import clsx from "clsx";
import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, sectionHeading } from "@/components/ui";
import { line } from "@/lib/lines";

export type LineStepsProps = SliceComponentProps<Content.LineStepsSlice>;

/** A journey drawn as a Métro line: each step is a station, the last one a terminus. */
export default function LineSteps({ slice }: LineStepsProps) {
	const { eyebrow, heading, description, steps } = slice.primary;
	const l = line(slice.primary.line);
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-pg-deep">
			<Container className="flex flex-col gap-14 py-20 md:py-28">
				<div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
					<div className="flex flex-col gap-3.5 md:max-w-3xl">
						{eyebrow && <p className={`type-display text-[1.375rem] font-bold ${l.text}`}>{eyebrow}</p>}
						<PrismicRichText field={heading} components={sectionHeading} />
					</div>
					<div className="text-[1.0625rem] leading-relaxed text-pg-mist md:max-w-sm">
						<PrismicRichText field={description} />
					</div>
				</div>
				<ol className={clsx("grid border-l-[6px] pl-6 md:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] md:border-l-0 md:border-t-[6px] md:pl-0", l.border)}>
					{steps.map((step, i) => {
						const last = i === steps.length - 1;
						return (
							<li key={i} className="relative flex flex-col gap-2.5 pb-10 md:pb-0 md:pr-6">
								<span
									aria-hidden
									className={clsx(
										"absolute -left-[2.4rem] top-0 h-6.5 w-6.5 rounded-full border-[6px] md:static md:-mt-4",
										l.border,
										last ? l.bg : "bg-pg-deep",
									)}
								/>
								<h3 className="type-display text-[2rem] md:mt-1.5">{step.heading}</h3>
								<div className="leading-relaxed text-pg-mist">
									<PrismicRichText field={step.description} />
								</div>
							</li>
						);
					})}
				</ol>
			</Container>
		</section>
	);
}
