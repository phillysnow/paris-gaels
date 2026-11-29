import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import { PrismicLink, PrismicRichText } from "@prismicio/react";
import type { SliceComponentProps } from "@prismicio/react";
import { newsCardClassName } from "@/components/NewsArticleCard";
import { SliceReveal } from "@/components/SliceReveal";
import { sectionIdFromKeyText } from "@/lib/section-id";
import { sliceSectionSurfaceClass } from "@/lib/sliceSurface";

type TrainingLocationsProps = SliceComponentProps<prismic.Content.TrainingLocationsSlice, { lang: string }>;

function Row({ icon, children }: { icon: string; children: React.ReactNode }) {
	const cls = "mt-4 flex gap-3 text-left text-sm text-pg-royal/70";
	const accent = "mt-0.5 h-5 w-5 shrink-0 text-pg-red";
	if (icon === "pin") {
		return (
			<div className={cls}>
				<svg className={accent} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
					<path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z" />
					<circle cx="12" cy="10" r="2.5" />
				</svg>
				<div className="text-pg-royal">{children}</div>
			</div>
		);
	}
	if (icon === "train") {
		return (
			<div className={cls}>
				<svg className={accent} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
					<circle cx="12" cy="12" r="10" />
					<text x="12" y="16.5" textAnchor="middle" fontSize="11" fontWeight="800" fontFamily="system-ui,sans-serif" fill="currentColor" stroke="none">M</text>
				</svg>
				<div className="text-pg-royal">{children}</div>
			</div>
		);
	}
	return (
		<div className={cls}>
			<svg className={accent} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
				<circle cx="12" cy="12" r="9" />
				<path d="M12 7v5l3 3" strokeLinecap="round" />
			</svg>
			<div className="text-pg-royal">{children}</div>
		</div>
	);
}

const venueCardClassStatic =
	"block overflow-hidden border border-pg-royal/20 bg-pg-card p-8 text-left";

export default function TrainingLocations({ slice, context: _ctx, index, slices }: TrainingLocationsProps) {
	const { primary, items } = slice;
	const anchor = sectionIdFromKeyText(primary.section_id, "training");
	const surface = sliceSectionSurfaceClass(slice.slice_type, index, slices);

	return (
		<SliceReveal id={anchor} className={`px-4 py-20 sm:py-28 ${surface}`}>
			<div className="mx-auto max-w-content text-center">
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
					<div className="slice-stack mx-auto mt-6 max-w-2xl overflow-hidden">
						<div className="slice-stack-inner text-pg-royal/70 in-[.surface-blue]:text-white/80 [&_a]:text-pg-royal [&_a]:underline">
							<PrismicRichText field={primary.intro} />
						</div>
					</div>
				) : null}
			</div>

			<div className="slice-items mx-auto mt-14 grid max-w-content gap-8 md:grid-cols-2">
				{items.map((item, i) => {
					const inner = (
						<>
							{isFilled.keyText(item.venue_name) ? (
								<h3 className="font-display text-2xl font-bold text-pg-royal">{item.venue_name}</h3>
							) : null}
							{isFilled.keyText(item.sports_line) ? (
								<p className="mt-2 font-display text-sm font-semibold text-pg-red">{item.sports_line}</p>
							) : null}
							{isFilled.keyText(item.address) ? (
								<Row icon="pin">
									<p>{item.address}</p>
								</Row>
							) : null}
							{isFilled.keyText(item.transport) ? (
								<Row icon="train">
									<p>{item.transport}</p>
								</Row>
							) : null}
							{isFilled.keyText(item.schedule) ? (
								<Row icon="clock">
									<p>{item.schedule}</p>
								</Row>
							) : null}
						</>
					);
					if (isFilled.link(item.maps_link)) {
						return (
							<div key={i} className="slice-stack overflow-hidden">
								<PrismicLink field={item.maps_link} className={`${newsCardClassName} slice-stack-inner block p-8`}>
									{inner}
								</PrismicLink>
							</div>
						);
					}
					return (
						<div key={i} className="slice-stack overflow-hidden">
							<article className={`${venueCardClassStatic} slice-stack-inner`}>
								{inner}
							</article>
						</div>
					);
				})}
			</div>
		</SliceReveal>
	);
}
