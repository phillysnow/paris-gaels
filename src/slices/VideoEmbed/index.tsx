import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";
import { SliceReveal } from "@/components/SliceReveal";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";

type VideoEmbedProps = SliceComponentProps<prismic.Content.VideoEmbedSlice, { lang: string }>;

export default function VideoEmbed({ slice, context: _ctx, index, slices }: VideoEmbedProps) {
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);

	if (!isFilled.embed(slice.primary.video)) return null;

	return (
		<SliceReveal className={`px-4 py-12 ${surface}`}>
			<div className="mx-auto max-w-content">
				<figure className="overflow-hidden border border-pg-royal/20">
					<div
						className="slice-reveal-media aspect-video w-full bg-black [&>iframe]:h-full [&>iframe]:w-full"
						dangerouslySetInnerHTML={{ __html: slice.primary.video.html ?? "" }}
					/>
					{isFilled.keyText(slice.primary.caption) ? (
						<figcaption className="border-t border-pg-royal/20 bg-white px-4 py-3 text-center text-sm text-pg-royal/70">
							{slice.primary.caption}
						</figcaption>
					) : null}
				</figure>
			</div>
		</SliceReveal>
	);
}
