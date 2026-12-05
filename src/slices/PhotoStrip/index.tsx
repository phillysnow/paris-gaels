import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";

export type PhotoStripProps = SliceComponentProps<Content.PhotoStripSlice>;

/** An edge-to-edge row of photos. */
export default function PhotoStrip({ slice }: PhotoStripProps) {
	const photos = slice.primary.photos.filter((p) => prismic.isFilled.image(p.image));
	if (photos.length === 0) return null;
	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="grid grid-cols-2 md:auto-cols-fr md:grid-flow-col">
			{photos.map((photo, i) => (
				<figure key={i} className="relative h-64 md:h-80">
					<PrismicNextImage field={photo.image} fill className="object-cover" sizes="(min-width: 768px) 25vw, 50vw" />
					{photo.caption && (
						<figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-semibold">
							{photo.caption}
						</figcaption>
					)}
				</figure>
			))}
		</section>
	);
}
