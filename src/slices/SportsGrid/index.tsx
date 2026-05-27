import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";
import Link from "next/link";
import { PrismicNextImage } from "@prismicio/next";
import { SliceReveal } from "@/components/SliceReveal";
import { sectionIdFromKeyText } from "@/lib/section-id";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";
import { createClient } from "@/prismicio";
import { urlSegmentForPrismicLang } from "@/i18n";

type SportsGridProps = SliceComponentProps<prismic.Content.SportsGridSlice, { lang: string }>;

export default async function SportsGrid({ slice, context, index, slices }: SportsGridProps) {
	const { primary } = slice;
	const anchor = sectionIdFromKeyText(primary.section_id, "sports");
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);

	const client = createClient();
	const sports = await client.getAllByType("sport", { lang: context.lang }).catch(() => []);
	const langSegment = urlSegmentForPrismicLang(context.lang) ?? "en";

	return (
		<SliceReveal id={anchor} className={`px-4 py-20 sm:py-28 ${surface}`}>
			<div className="mx-auto max-w-content text-center">
				{isFilled.keyText(primary.eyebrow) ? (
					<div className="slice-stack overflow-hidden">
						<p className="slice-stack-inner font-display text-sm font-semibold uppercase tracking-[0.2em] text-pg-red">
							{primary.eyebrow}
						</p>
					</div>
				) : null}
				{isFilled.keyText(primary.title) ? (
					<div className="slice-stack mt-3 overflow-hidden">
						<h2 className="slice-stack-inner font-display text-3xl font-bold text-pg-royal [.surface-blue_&]:text-white sm:text-4xl md:text-5xl">
							{primary.title}
						</h2>
					</div>
				) : null}
			</div>

			{sports.length > 0 ? (
				<div className="slice-items mx-auto mt-14 grid max-w-content grid-cols-2 gap-4 lg:grid-cols-4">
					{sports.map((sport, i) => (
						<div key={sport.id} className="slice-stack overflow-hidden">
							<Link href={`/${langSegment}/sports/${sport.uid}`} className="slice-stack-inner block">
								<article className="border border-pg-royal/20 bg-pg-card transition-colors duration-150 hover:border-pg-red">
									<div className="relative">
										{isFilled.image(sport.data.featured_image) ? (
											<PrismicNextImage
												field={sport.data.featured_image}
												className="h-auto w-full"
												sizes="(max-width: 640px) 50vw, 25vw"
											/>
										) : (
											<div className="aspect-square bg-pg-royal/10" />
										)}
										<span className="absolute bottom-0 left-0 bg-pg-red px-2.5 py-1 font-display text-xs font-bold leading-none text-white">
											{String(i + 1).padStart(2, "0")}
										</span>
									</div>
									<div className="border-t border-pg-royal/20 p-4">
										{isFilled.keyText(sport.data.sport_name) ? (
											<h3 className="font-display text-sm font-bold uppercase tracking-wide text-pg-royal [.surface-blue_&]:text-white">
												{sport.data.sport_name}
											</h3>
										) : null}
										{isFilled.keyText(sport.data.category_badge) ? (
											<p className="mt-1 text-xs text-pg-royal/60 [.surface-blue_&]:text-white/60">
												{sport.data.category_badge}
											</p>
										) : null}
									</div>
								</article>
							</Link>
						</div>
					))}
				</div>
			) : null}
		</SliceReveal>
	);
}
