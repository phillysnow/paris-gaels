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

const accentBar: Record<string, string> = {
	blue: "bg-pg-royal",
	red: "bg-pg-red",
};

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
				<div className="slice-stack mt-3 overflow-hidden">
					<h2 className="slice-stack-inner font-display text-3xl font-bold text-pg-ink sm:text-4xl md:text-5xl">
						{isFilled.keyText(primary.title_white) ? (
							<span className="text-pg-ink">{primary.title_white} </span>
						) : null}
						{isFilled.keyText(primary.title_gold) ? (
							<span className="text-pg-red">{primary.title_gold}</span>
						) : null}
					</h2>
				</div>
			</div>

			{sports.length > 0 ? (
				<div className="slice-items mx-auto mt-14 grid max-w-content gap-6 md:grid-cols-2">
					{sports.map((sport) => {
						const bar = accentBar[sport.data.accent ?? "blue"] ?? accentBar.blue;
						return (
							<div key={sport.id} className="slice-stack overflow-hidden rounded-xl">
								<Link
									href={`/${langSegment}/sports/${sport.uid}`}
									className="block h-full"
								>
									<article className="slice-stack-inner relative h-full overflow-hidden rounded-xl border border-pg-card-border bg-pg-card text-left shadow-sm shadow-black/5 transition-shadow hover:shadow-md">
										<div className={`absolute left-0 top-0 h-full w-1.5 ${bar}`} />
										{isFilled.image(sport.data.featured_image) ? (
											<div className="relative h-40 w-full overflow-hidden">
												<PrismicNextImage
													field={sport.data.featured_image}
													fill
													className="object-cover object-center"
													sizes="(max-width: 768px) 100vw, 50vw"
												/>
											</div>
										) : null}
										<div className="p-6 pl-8">
											<div className="mb-3 flex items-start justify-between gap-3">
												{isFilled.keyText(sport.data.sport_name) ? (
													<h3 className="font-display text-xl font-bold text-pg-ink">
														{sport.data.sport_name}
													</h3>
												) : null}
												{isFilled.keyText(sport.data.category_badge) ? (
													<span className="shrink-0 rounded bg-pg-surface-blue px-2.5 py-1 text-xs font-medium text-pg-ink ring-1 ring-pg-card-border">
														{sport.data.category_badge}
													</span>
												) : null}
											</div>
											{isFilled.keyText(sport.data.description) ? (
												<p className="text-sm leading-relaxed text-pg-muted">
													{sport.data.description}
												</p>
											) : null}
										</div>
									</article>
								</Link>
							</div>
						);
					})}
				</div>
			) : null}
		</SliceReveal>
	);
}
