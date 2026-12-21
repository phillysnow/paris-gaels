import type { JerseyLabels } from "./JerseyViewer";

/** The Prismic fields that word the shirt viewer. Any left empty fall back to the defaults below. */
export type JerseyLabelFields = {
	slot_label?: string | null;
	upload_label?: string | null;
	white_label?: string | null;
	reset_label?: string | null;
	hint?: string | null;
	image_alt?: string | null;
};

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

/** The viewer's words for a page in `lang` (a Prismic locale such as fr-fr or en-gb). */
export function jerseyLabels(fields: JerseyLabelFields, lang: string | undefined): JerseyLabels {
	const d = defaults[lang?.startsWith("en") ? "en" : "fr"];
	return {
		slot: fields.slot_label || d.slot,
		upload: fields.upload_label || d.upload,
		white: fields.white_label || d.white,
		reset: fields.reset_label || d.reset,
		hint: fields.hint || d.hint,
		alt: fields.image_alt || d.alt,
	};
}
