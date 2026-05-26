import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { SliceReveal } from "@/components/SliceReveal";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";

type ImageGalleryProps = SliceComponentProps<prismic.Content.ImageGallerySlice, { lang: string }>;

export default function ImageGallery({ slice, context: _ctx, index, slices }: ImageGalleryProps) {
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);
	const filledItems = slice.items.filter((item) => isFilled.image(item.image));

	if (filledItems.length === 0) return null;

	return (
		<SliceReveal className={`px-4 py-12 ${surface}`}>
			<div className="mx-auto max-w-content">
				<div className="slice-items grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{filledItems.map((item, i) => (
						<figure
							key={i}
							className="slice-stack overflow-hidden rounded-xl border border-pg-card-border bg-pg-card shadow-sm shadow-black/5"
						>
							<div className="slice-stack-inner overflow-hidden">
								<PrismicNextImage
									field={item.image}
									className="h-56 w-full object-cover"
									sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
								/>
							</div>
							{isFilled.keyText(item.caption) ? (
								<figcaption className="px-3 py-2 text-sm text-pg-muted">
									{item.caption}
								</figcaption>
							) : null}
						</figure>
					))}
				</div>
			</div>
		</SliceReveal>
	);
}
