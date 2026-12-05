import clsx from "clsx";
import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, Ctas, Roundel } from "@/components/ui";
import { line } from "@/lib/lines";

export type CtaBandProps = SliceComponentProps<Content.CtaBandSlice>;

/** A closing band that asks for one thing, in the colour of the page's line. */
export default function CtaBand({ slice }: CtaBandProps) {
	const l = line(slice.primary.line);
	const onYellow = slice.primary.line === "yellow";
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className={clsx(l.bg, l.onBg)}>
			<Container className="flex flex-col gap-8 py-20 md:flex-row md:items-end md:justify-between md:py-24">
				<div className="flex flex-col gap-5 md:max-w-3xl">
					<PrismicRichText
						field={slice.primary.heading}
						components={{ heading2: ({ children }) => <h2 className="type-display text-[3.25rem] md:text-7xl">{children}</h2> }}
					/>
					<div className="text-lg leading-relaxed opacity-90">
						<PrismicRichText field={slice.primary.description} components={{ strong: ({ children }) => <strong className="font-bold">{children}</strong> }} />
					</div>
				</div>
				<div className="flex flex-col items-start gap-4 md:items-end">
					<Roundel value={slice.primary.line === "yellow" ? "red" : "yellow"} size="lg" label="→" />
					<Ctas links={slice.primary.cta} tone={onYellow ? "navy" : "white"} />
				</div>
			</Container>
		</section>
	);
}
