import { isFilled } from "@prismicio/client";
import type * as prismic from "@prismicio/client";
import { PrismicNextImage } from "@prismicio/next";
import { PrismicLink, PrismicRichText } from "@prismicio/react";
import type { SliceComponentProps } from "@prismicio/react";
import { sectionIdFromKeyText } from "@/lib/section-id";

type HeroProps = SliceComponentProps<prismic.Content.HeroSlice, { lang: string }>;

export default function Hero({ slice, context: _ctx }: HeroProps) {
	const { primary } = slice;
	const anchor = sectionIdFromKeyText(primary.section_id, "hero");

	return (
		<section
			id={anchor}
			className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-pg-royal px-4 py-28 text-center"
		>
			{isFilled.image(primary.background_image) ? (
				<>
					<div className="hero-bg-media pointer-events-none absolute inset-0 overflow-hidden">
						<PrismicNextImage
							field={primary.background_image}
							fill
							className="object-cover"
							sizes="100vw"
							priority
							loader={null}
						/>
					</div>
					<div className="hero-bg-overlay pointer-events-none absolute inset-0 bg-pg-royal/50" />
				</>
			) : (
				<div className="hero-bg-media absolute inset-0 bg-pg-royal" />
			)}

			<div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-6">
				{isFilled.keyText(primary.eyebrow) ? (
					<p className="font-display text-base font-extrabold uppercase tracking-[0.2em] text-pg-red">
						{primary.eyebrow}
					</p>
				) : null}

				{isFilled.keyText(primary.title) ? (
					<h1 className="font-display text-5xl font-extrabold tracking-wide text-white sm:text-6xl md:text-7xl lg:text-8xl">
						{primary.title}
					</h1>
				) : null}

				{isFilled.richText(primary.description) ? (
					<div className="max-w-2xl text-base text-white/85 sm:text-lg [&_a]:text-white [&_a]:underline">
						<PrismicRichText field={primary.description} />
					</div>
				) : null}

				{(isFilled.link(primary.primary_cta) || isFilled.link(primary.secondary_cta)) ? (
					<div className="mt-4 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
							{isFilled.link(primary.primary_cta) ? (
								<PrismicLink
									field={primary.primary_cta}
									className="inline-flex min-h-12 min-w-[12rem] items-center justify-center rounded bg-pg-red px-8 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition-colors duration-150 hover:bg-red-600"
								/>
							) : null}
							{isFilled.link(primary.secondary_cta) ? (
								<PrismicLink
									field={primary.secondary_cta}
									className="inline-flex min-h-12 min-w-[12rem] items-center justify-center rounded bg-white px-8 py-3 font-display text-sm font-bold uppercase tracking-wide text-pg-royal transition-colors duration-150 hover:bg-white/90"
								/>
							) : null}
						</div>
				) : null}
			</div>

			<div
				className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-white opacity-85"
				aria-hidden
			>
				<div className="hero-scroll-hint">
					<svg width="28" height="40" viewBox="0 0 28 40" fill="none">
						<rect x="6" y="6" width="16" height="22" rx="8" stroke="currentColor" strokeWidth="2" />
						<path d="M14 12v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
					</svg>
				</div>
			</div>
		</section>
	);
}
