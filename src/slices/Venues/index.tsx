import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { Link as PrismicNextLink } from "@/components/Link";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, sectionHeading } from "@/components/ui";

export type VenuesProps = SliceComponentProps<Content.VenuesSlice>;

/** Where and when the club trains. */
const labels = {
	fr: { address: "Adresse", transport: "Accès", schedule: "Planning" },
	en: { address: "Address", transport: "Getting there", schedule: "Schedule" },
};

/** A labelled detail. The label sits above its value, or beside it where the card spans the page. */
function Detail({ label, value }: { label: string; value: string | null }) {
	if (!value) return null;
	return (
		<div className="flex flex-col gap-0.5 sm:grid sm:grid-cols-[6.5rem_1fr] sm:items-baseline sm:gap-2 lg:flex lg:gap-0.5">
			<dt className="text-sm font-semibold text-pg-mist-2">{label}</dt>
			<dd>{value}</dd>
		</div>
	);
}

export default function Venues({ slice, context }: VenuesProps) {
	const { eyebrow, heading, description, venues } = slice.primary;
	const t = (context as { lang?: string } | undefined)?.lang?.startsWith("en") ? labels.en : labels.fr;
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-pg-navy">
			<Container className="flex flex-col gap-12 py-20 md:py-28">
				<div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
					<div className="flex flex-col gap-3.5 md:max-w-3xl">
						{eyebrow && <p className="type-eyebrow text-pg-red-soft">{eyebrow}</p>}
						<PrismicRichText field={heading} components={sectionHeading} />
					</div>
					<div className="text-[1.0625rem] leading-relaxed text-pg-mist md:max-w-sm">
						<PrismicRichText field={description} />
					</div>
				</div>
				<ul className="grid gap-4 lg:grid-cols-3">
					{venues.map((venue, i) => (
						// Three across, the cards share rows so their details start level whatever the length of the name.
						<li key={i} className="flex flex-col gap-4 rounded-3xl border border-pg-rule-2 p-7 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:gap-5">
							<div className="flex flex-col gap-1.5">
								{venue.sports && <p className="text-sm font-bold text-pg-red-soft">{venue.sports}</p>}
								<h3 className="type-display text-4xl">{venue.name}</h3>
							</div>
							<dl className="flex flex-col gap-3.5 text-pg-mist sm:gap-2 lg:gap-3.5">
								<Detail label={t.address} value={venue.address} />
								<Detail label={t.transport} value={venue.transport} />
								<Detail label={t.schedule} value={venue.schedule} />
							</dl>
							{prismic.isFilled.link(venue.map) && (
								<PrismicNextLink field={venue.map} className="mt-auto self-start justify-self-start font-bold underline decoration-1 underline-offset-4 hover:text-pg-red-soft" />
							)}
						</li>
					))}
				</ul>
			</Container>
		</section>
	);
}
