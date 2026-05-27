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
			className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-pg-deep px-4 py-28 text-center"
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
					<div className="hero-bg-overlay pointer-events-none absolute inset-0 bg-pg-ink/70" />
				</>
			) : (
				<div className="hero-bg-media absolute inset-0 bg-pg-ink" />
			)}

			<div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-6">
				{isFilled.keyText(primary.eyebrow) ? (
					<div className="hero-stack max-w-full overflow-hidden">
						<p className="hero-stack-inner font-display text-sm font-semibold uppercase tracking-[0.2em] text-pg-anniversary">
							{primary.eyebrow}
						</p>
					</div>
				) : null}

				{(isFilled.keyText(primary.title_white) || isFilled.keyText(primary.title_gold)) ? (
					<h1 className="flex w-full max-w-4xl flex-col items-center gap-1 sm:gap-2 font-display font-extrabold leading-tight tracking-tight">
						{isFilled.keyText(primary.title_white) ? (
							<div className="hero-stack w-full overflow-hidden">
								<span className="hero-stack-inner block text-4xl text-white sm:text-5xl md:text-6xl lg:text-7xl">
									{primary.title_white}
								</span>
							</div>
						) : null}
						{isFilled.keyText(primary.title_gold) ? (
							<div className="hero-stack w-full overflow-hidden">
								<span className="hero-stack-inner mt-1 block text-4xl text-pg-red sm:text-5xl md:text-6xl lg:text-7xl">
									{primary.title_gold}
								</span>
							</div>
						) : null}
					</h1>
				) : null}

				{isFilled.richText(primary.description) ? (
					<div className="hero-stack max-w-2xl overflow-hidden">
						<div className="hero-stack-inner text-base text-white/85 sm:text-lg [&_a]:text-white [&_a]:underline">
							<PrismicRichText field={primary.description} />
						</div>
					</div>
				) : null}

				{(isFilled.link(primary.primary_cta) || isFilled.link(primary.secondary_cta)) ? (
					<div className="hero-stack mt-4 overflow-hidden">
						<div className="hero-stack-inner flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
							{isFilled.link(primary.primary_cta) ? (
								<PrismicLink
									field={primary.primary_cta}
									className="inline-flex min-h-12 min-w-[12rem] items-center justify-center rounded bg-pg-red px-8 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition-colors duration-150 hover:bg-red-600"
								/>
							) : null}
							{isFilled.link(primary.secondary_cta) ? (
								<PrismicLink
									field={primary.secondary_cta}
									className="inline-flex min-h-12 min-w-[12rem] items-center justify-center rounded border-2 border-white px-8 py-3 font-display text-sm font-bold uppercase tracking-wide text-white transition-colors duration-150 hover:bg-white/10"
								/>
							) : null}
						</div>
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
