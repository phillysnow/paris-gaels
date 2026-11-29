import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicRichText } from "@prismicio/react";
import type { SliceComponentProps } from "@prismicio/react";
import { SliceReveal } from "@/components/SliceReveal";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";

type TextBlockProps = SliceComponentProps<prismic.Content.TextBlockSlice, { lang: string }>;

const proseClass =
	"prose prose-lg prose-slate max-w-none prose-headings:font-display prose-headings:text-pg-royal prose-p:text-pg-royal/70 prose-li:text-pg-royal/70 prose-a:text-pg-royal prose-strong:text-pg-royal prose-headings:in-[.surface-blue]:text-white prose-p:in-[.surface-blue]:text-white/80 prose-li:in-[.surface-blue]:text-white/80 prose-strong:in-[.surface-blue]:text-white prose-a:in-[.surface-blue]:text-white/80";

export default function TextBlock({ slice, index, slices }: TextBlockProps) {
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);
	const { variation } = slice;

	if (variation === "videoRight" || variation === "videoLeft") {
		const primary = slice.primary as { body: prismic.RichTextField; video: prismic.EmbedField };
		const hasVideo = isFilled.embed(primary.video);

		return (
			<SliceReveal className={`px-4 py-16 ${surface}`}>
				<div className="mx-auto max-w-content">
					<div className={`flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-16 ${variation === "videoLeft" ? "lg:flex-row-reverse" : ""}`}>
						<div className="min-w-0 flex-1">
							<div className="slice-stack overflow-hidden">
								<div className={`slice-stack-inner ${proseClass}`}>
									<PrismicRichText field={primary.body} />
								</div>
							</div>
						</div>
						{hasVideo ? (
							<div className="w-full shrink-0 lg:w-[45%]">
								<div className="overflow-hidden border border-pg-royal/20 bg-black">
									<div
										className="aspect-video w-full [&>iframe]:h-full [&>iframe]:w-full"
										dangerouslySetInnerHTML={{ __html: primary.video.html ?? "" }}
									/>
								</div>
							</div>
						) : null}
					</div>
				</div>
			</SliceReveal>
		);
	}

	if (variation === "imageRight" || variation === "imageLeft") {
		const primary = slice.primary as { body: prismic.RichTextField; image: prismic.ImageField };
		const hasImage = isFilled.image(primary.image);

		return (
			<SliceReveal className={`px-4 py-16 ${surface}`}>
				<div className="mx-auto max-w-content">
					<div className={`flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-16 ${variation === "imageLeft" ? "lg:flex-row-reverse" : ""}`}>
						<div className="min-w-0 flex-1">
							<div className={`slice-stack overflow-hidden`}>
								<div className={`slice-stack-inner ${proseClass}`}>
									<PrismicRichText field={primary.body} />
								</div>
							</div>
						</div>
						{hasImage ? (
							<div className="w-full shrink-0 lg:w-[45%]">
								<PrismicNextImage
									field={primary.image}
									sizes="(min-width: 1024px) 45vw, 100vw"
									className="h-auto w-full rounded-sm border border-pg-royal/10 object-cover shadow-xs"
								/>
							</div>
						) : null}
					</div>
				</div>
			</SliceReveal>
		);
	}

	return (
		<SliceReveal variant="minimal" className={`px-4 py-16 ${surface}`}>
			<div className="slice-stack mx-auto max-w-content overflow-hidden">
				<div className={`slice-stack-inner ${proseClass}`}>
					<PrismicRichText field={slice.primary.body} />
				</div>
			</div>
		</SliceReveal>
	);
}
