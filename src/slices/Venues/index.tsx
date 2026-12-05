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
				<ul className="grid gap-4 md:grid-cols-2">
					{venues.map((venue, i) => (
						<li key={i} className="flex flex-col gap-4 rounded-3xl border border-pg-rule-2 p-7">
							<div className="flex flex-col gap-1.5">
								{venue.sports && <p className="text-sm font-bold text-pg-red-soft">{venue.sports}</p>}
								<h3 className="type-display text-4xl">{venue.name}</h3>
							</div>
							<dl className="grid gap-2 text-[0.9375rem] text-pg-mist sm:grid-cols-[6.5rem_1fr]">
								{venue.address && (
									<>
										<dt className="font-semibold text-pg-mist-2">{t.address}</dt>
										<dd>{venue.address}</dd>
									</>
								)}
								{venue.transport && (
									<>
										<dt className="font-semibold text-pg-mist-2">{t.transport}</dt>
										<dd>{venue.transport}</dd>
									</>
								)}
								{venue.schedule && (
									<>
										<dt className="font-semibold text-pg-mist-2">{t.schedule}</dt>
										<dd>{venue.schedule}</dd>
									</>
								)}
							</dl>
							{prismic.isFilled.link(venue.map) && (
								<PrismicNextLink field={venue.map} className="mt-auto self-start font-bold underline decoration-1 underline-offset-4 hover:text-pg-red-soft" />
							)}
						</li>
					))}
				</ul>
			</Container>
		</section>
	);
}
