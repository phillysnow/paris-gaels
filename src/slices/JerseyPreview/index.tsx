import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Ctas, Container, sectionHeading } from "@/components/ui";

import { JerseyViewer, type JerseyLabels } from "./JerseyViewer";

export type JerseyPreviewProps = SliceComponentProps<Content.JerseyPreviewSlice, { lang?: string }>;

/** Words to fall back on while a field is still empty in Prismic. */
const defaults: Record<"fr" | "en", JerseyLabels> = {
	fr: {
		slot: "Votre logo ici",
		upload: "Essayez votre logo",
		white: "Impression blanche",
		reset: "Retirer",
		hint: "Faites glisser pour tourner le maillot. Votre logo reste sur votre appareil.",
		alt: "Le maillot des Paris Gaels en 3D, avec l'emplacement sponsor sur la poitrine",
	},
	en: {
		slot: "Your logo here",
		upload: "Try your logo",
		white: "Print in white",
		reset: "Remove",
		hint: "Drag to turn the shirt. Your logo stays on your device.",
		alt: "The Paris Gaels shirt in 3D, with the sponsor space on the chest",
	},
};

/** The club shirt in 3D, with the front-of-shirt slot for a sponsor to try their logo in. */
export default function JerseyPreview({ slice, context }: JerseyPreviewProps) {
	const p = slice.primary;
	const d = defaults[context?.lang?.startsWith("en") ? "en" : "fr"];
	const labels: JerseyLabels = {
		slot: p.slot_label || d.slot,
		upload: p.upload_label || d.upload,
		white: p.white_label || d.white,
		reset: p.reset_label || d.reset,
		hint: p.hint || d.hint,
		alt: p.image_alt || d.alt,
	};
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="overflow-clip bg-pg-night">
			<Container className="py-20 md:py-28">
				<JerseyViewer labels={labels} after={p.cta.some(prismic.isFilled.link) ? <Ctas links={p.cta} /> : undefined}>
					<div className="flex flex-col gap-5">
						{p.eyebrow && <p className="type-display text-[1.375rem] font-bold text-pg-gold">{p.eyebrow}</p>}
						<PrismicRichText field={p.heading} components={sectionHeading} />
						{prismic.isFilled.richText(p.description) && (
							<div className="max-w-md text-[1.0625rem] leading-relaxed text-pg-mist">
								<PrismicRichText field={p.description} />
							</div>
						)}
					</div>
				</JerseyViewer>
			</Container>
		</section>
	);
}
