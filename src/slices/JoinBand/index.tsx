import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import { PrismicLink, PrismicRichText } from "@prismicio/react";
import { PrismicNextImage } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { SliceReveal } from "@/components/SliceReveal";
import { sectionIdFromKeyText } from "@/lib/section-id";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";

type JoinBandProps = SliceComponentProps<prismic.Content.JoinBandSlice, { lang: string }>;

const yOffsets = [
	"translate-y-0",
	"-translate-y-10",
	"translate-y-8",
	"-translate-y-4",
	"translate-y-12",
	"-translate-y-6",
	"translate-y-3",
	"-translate-y-12",
];

export default function JoinBand({ slice, context: _ctx, index, slices }: JoinBandProps) {
	const { primary, items } = slice;
	const anchor = sectionIdFromKeyText(primary.section_id, "join");
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);
	const hasGallery = Array.isArray(items) && items.some((item) => isFilled.image(item.image));

	const row1 = hasGallery ? [...items, ...items] : [];
	const row2 = hasGallery ? [...[...items].reverse(), ...[...items].reverse()] : [];

	return (
		<SliceReveal variant="centered" id={anchor} className={`py-20 text-center sm:py-28 ${surface}`}>
			<div className="px-4">
				<div className="mx-auto max-w-3xl">
					{isFilled.keyText(primary.eyebrow) ? (
						<div className="slice-stack overflow-hidden">
							<p className="slice-stack-inner font-display text-base font-extrabold uppercase tracking-[0.2em] text-pg-red">
								{primary.eyebrow}
							</p>
						</div>
					) : null}
					{isFilled.keyText(primary.title) ? (
						<div className="slice-stack mt-3 overflow-hidden pb-2">
							<h2 className="slice-stack-inner font-display text-3xl font-bold leading-[1.2] text-pg-royal [.surface-blue_&]:text-white sm:text-4xl md:text-5xl">
								{primary.title}
							</h2>
						</div>
					) : null}
					{isFilled.richText(primary.description) ? (
						<div className="slice-stack mt-6 overflow-hidden">
							<div className="slice-stack-inner text-lg text-pg-royal/70 [.surface-blue_&]:text-white/80 [&_a]:text-pg-royal [&_a]:underline">
								<PrismicRichText field={primary.description} />
							</div>
						</div>
					) : null}
					{isFilled.link(primary.contact_link) ? (
						<div className="slice-stack mt-10 overflow-hidden">
							<div className="slice-stack-inner">
								<PrismicLink
									field={primary.contact_link}
									className="inline-flex items-center justify-center gap-2 rounded bg-pg-red px-8 py-4 font-display text-sm font-bold uppercase tracking-wide text-white transition-colors duration-150 hover:bg-red-600"
								/>
							</div>
						</div>
					) : null}
				</div>
			</div>
			{hasGallery && (
				<div className="mt-4 overflow-x-hidden py-16">
					<div className="flex gap-20 will-change-transform [animation:marquee_70s_linear_infinite] [backface-visibility:hidden]">
						{row1.map((item, i) => (
							<div key={i} className={`shrink-0 ${yOffsets[i % yOffsets.length]}`}>
								<PrismicNextImage
									field={item.image}
									sizes="(min-width: 640px) 480px, 420px"
									className="h-64 w-auto border-[12px] border-blue-100 sm:h-72"
								/>
							</div>
						))}
					</div>
					<div className="mt-16 flex gap-20 will-change-transform [animation:marquee_90s_linear_infinite] [backface-visibility:hidden]">
						{row2.map((item, i) => (
							<div key={i} className={`shrink-0 ${yOffsets[(i + 4) % yOffsets.length]}`}>
								<PrismicNextImage
									field={item.image}
									sizes="(min-width: 640px) 480px, 420px"
									className="h-64 w-auto border-[12px] border-blue-100 sm:h-72"
								/>
							</div>
						))}
					</div>
				</div>
			)}
		</SliceReveal>
	);
}
