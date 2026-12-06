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
			className="relative isolate overflow-hidden bg-pg-night select-none md:h-[max(660px,min(56.25vw,900px))]"
		>
			<Game fields={slice.primary}>
				<div className="pointer-events-none absolute inset-x-0 top-24 z-10 md:top-28">
					<div className="mx-auto max-w-(--container-site) px-5 md:px-10">
						<div className="flex max-w-xl flex-col gap-3 md:gap-4">
							{slice.primary.eyebrow && <p className="type-eyebrow text-[0.6875rem] text-pg-red-soft md:text-xs">{slice.primary.eyebrow}</p>}
							<PrismicRichText
								field={slice.primary.heading}
								components={{
									heading1: ({ children }) => <h1 className="type-display text-[2.75rem] md:text-6xl xl:text-[5.75rem]">{children}</h1>,
								}}
							/>
							<div className="hidden max-w-md text-[1.0625rem] leading-relaxed text-pg-mist lg:block">
								<PrismicRichText field={slice.primary.description} />
							</div>
						</div>
					</div>
				</div>
			</Game>
		</section>
	);
}
