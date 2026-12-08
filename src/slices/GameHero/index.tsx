import type { Content } from "@prismicio/client";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";

import { Game } from "./Game";

export type GameHeroProps = SliceComponentProps<Content.GameHeroSlice>;

/**
 * Homepage hero: a playable night pitch under the Eiffel Tower. Visitors kick
 * an O'Neill's football over the bar; each score reveals one of the rewards.
 */
export default function GameHero({ slice }: GameHeroProps) {
	return (
		<section
			data-slice-type={slice.slice_type}
			data-slice-variation={slice.variation}
			className="@container relative overflow-clip bg-pg-night select-none max-md:flex max-md:min-h-svh max-md:flex-col lg:h-[max(660px,min(56.25vw,900px))]"
		>
			{/*
			 * From lg up the headline sits over the scene. --room is the width from
			 * the text's left edge to just short of the left post (the scene is
			 * centred and scaled by max(width/1600, height/900), so the post's left
			 * edge is 145 scene units left of centre). The headline is sized so its
			 * longest line (about 5.25em) fits, and wraps rather than overlap.
			 */}
			<Game fields={slice.primary}>
				<div className="pointer-events-none relative z-10 pt-[7.25rem] md:pt-24 lg:absolute lg:inset-x-0 lg:top-28 lg:pt-0 lg:[--room:calc(50cqw_-_max(9.0625cqw,106.33px)_-_max(40px,50cqw_-_620px)_-_2rem)]">
					<div className="mx-auto max-w-(--container-site) px-5 md:px-10">
						<div className="flex max-w-xl flex-col gap-3 md:gap-4">
							{slice.primary.eyebrow && <p className="type-eyebrow hidden text-xs text-pg-red-soft md:block">{slice.primary.eyebrow}</p>}
							<PrismicRichText
								field={slice.primary.heading}
								components={{
									heading1: ({ children }) => <h1 className="type-display text-[2.75rem] md:text-6xl lg:max-w-(--room) xl:text-[length:min(5.75rem,calc(var(--room)/5.25))]">{children}</h1>,
								}}
							/>
							<div className="hidden max-w-[min(28rem,var(--room))] text-[1.0625rem] leading-relaxed text-pg-mist lg:block">
								<PrismicRichText field={slice.primary.description} />
							</div>
						</div>
					</div>
				</div>
			</Game>
		</section>
	);
}
