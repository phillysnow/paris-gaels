import clsx from "clsx";
import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container } from "@/components/ui";

export type StatementProps = SliceComponentProps<Content.StatementSlice>;

const themes = { blue: "bg-pg-royal text-[#DCE5FA]", navy: "bg-pg-deep text-pg-mist", red: "bg-pg-red text-white" };

/** A big, confident line about who the club is, with a short paragraph beside it. */
export default function Statement({ slice }: StatementProps) {
	const theme = themes[slice.primary.theme ?? "blue"] ?? themes.blue;
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className={clsx(theme)}>
			<Container className="flex flex-col gap-10 py-20 md:flex-row md:items-center md:gap-12 md:py-24">
				<div className="text-white md:flex-[1.6]">
					<PrismicRichText
						field={slice.primary.heading}
						components={{ heading2: ({ children }) => <h2 className="type-display text-[2.75rem] md:text-6xl lg:text-7xl">{children}</h2> }}
					/>
				</div>
				<div className="text-lg leading-relaxed md:flex-1">
					<PrismicRichText field={slice.primary.body} />
				</div>
			</Container>
		</section>
	);
}
