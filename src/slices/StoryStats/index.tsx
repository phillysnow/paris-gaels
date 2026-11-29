import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import type { SliceComponentProps } from "@prismicio/react";
import { SliceReveal } from "@/components/SliceReveal";
import { sectionIdFromKeyText } from "@/lib/section-id";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";

type StoryStatsProps = SliceComponentProps<prismic.Content.StoryStatsSlice, { lang: string }>;

function StatIcon({ name }: { name: string }) {
	const cls = "h-8 w-8 text-pg-red";
	switch (name) {
		case "globe":
			return (
				<svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
					<circle cx="12" cy="12" r="10" />
					<path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
				</svg>
			);
		case "users":
			return (
				<svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
					<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
					<circle cx="9" cy="7" r="4" />
					<path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
				</svg>
			);
		case "trophy":
			return (
				<svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
					<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14v8M14 14v8M8 6h8v5a4 4 0 0 1-8 0V6z" />
				</svg>
			);
		case "calendar":
		default:
			return (
				<svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
					<rect x="3" y="4" width="18" height="18" rx="2" />
					<path d="M16 2v4M8 2v4M3 10h18" />
				</svg>
			);
	}
}

export default function StoryStats({ slice, context: _ctx, index, slices }: StoryStatsProps) {
	const { primary, items } = slice;
	const anchor = sectionIdFromKeyText(primary.section_id, "about");
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);

	return (
		<SliceReveal id={anchor} className={`px-4 py-20 text-center sm:py-28 ${surface}`}>
			<div className="mx-auto max-w-content">
				{isFilled.keyText(primary.eyebrow) ? (
					<div className="slice-stack overflow-hidden">
						<p className="slice-stack-inner font-display text-base font-extrabold uppercase tracking-[0.2em] text-pg-red">
							{primary.eyebrow}
						</p>
					</div>
				) : null}
				{isFilled.keyText(primary.title) ? (
					<div className="slice-stack mt-3 overflow-hidden pb-2">
						<h2 className="slice-stack-inner font-display text-3xl font-bold leading-[1.2] text-pg-royal in-[.surface-blue]:text-white sm:text-4xl md:text-5xl">
							{primary.title}
						</h2>
					</div>
				) : null}
				{isFilled.richText(primary.intro) ? (
					<div className="slice-stack mx-auto mt-6 max-w-3xl overflow-hidden">
						<div className="slice-stack-inner text-pg-royal/70 in-[.surface-blue]:text-white/80 [&_a]:text-pg-royal [&_a]:underline">
							<PrismicRichText field={primary.intro} />
						</div>
					</div>
				) : null}

				{items.length > 0 ? (
					<ul className="slice-items mt-14 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
						{items.map((item, i) => (
							<li key={i} className="slice-stack overflow-hidden">
								<div className="slice-stack-inner border border-pg-royal/20 bg-pg-card px-5 py-8 in-[.surface-blue]:border-white/20 in-[.surface-blue]:bg-white/10">
									<div className="mb-4 flex justify-center">
										<StatIcon name={item.icon ?? ""} />
									</div>
									{isFilled.keyText(item.stat_value) ? (
										<p className="font-display text-3xl font-bold text-pg-royal in-[.surface-blue]:text-white">{item.stat_value}</p>
									) : null}
									{isFilled.keyText(item.stat_label) ? (
										<p className="mt-2 text-sm text-pg-royal/70 in-[.surface-blue]:text-white/60">{item.stat_label}</p>
									) : null}
								</div>
							</li>
						))}
					</ul>
				) : null}
			</div>
		</SliceReveal>
	);
}
