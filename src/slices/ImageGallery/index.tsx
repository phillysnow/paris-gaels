import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";
import { SliceReveal } from "@/components/SliceReveal";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";
import { GalleryGrid } from "./GalleryGrid";

type ImageGalleryProps = SliceComponentProps<prismic.Content.ImageGallerySlice, { lang: string }>;

export default function ImageGallery({ slice, context: _ctx, index, slices }: ImageGalleryProps) {
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);
	const filledItems = slice.items
		.filter((item) => isFilled.image(item.image))
		.map((item) => ({ image: item.image, caption: item.caption }));

	if (filledItems.length === 0) return null;

	return (
		<SliceReveal className={`px-4 py-12 ${surface}`}>
			<div className="mx-auto max-w-content">
				<GalleryGrid items={filledItems} />
			</div>
		</SliceReveal>
	);
}
