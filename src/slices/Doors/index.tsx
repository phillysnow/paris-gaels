import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { Link as PrismicNextLink } from "@/components/Link";
import type { SliceComponentProps } from "@prismicio/react";

import { PrismicRichText } from "@/components/PrismicRichText";
import { Container, Roundel, sectionHeading } from "@/components/ui";
import { line } from "@/lib/lines";
import { UnlockLabel, Unlockable } from "@/lib/unlock";

export type DoorsProps = SliceComponentProps<Content.DoorsSlice>;

/** One card per audience. On the homepage each card lights up as the visitor scores. */
export default function Doors({ slice }: DoorsProps) {
	const { heading, doors, locked_label, unlocked_label } = slice.primary;
	return (
		<section id="doors" data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="border-t-[6px] border-pg-red bg-pg-navy">
			<Container className="flex flex-col gap-10 py-20 md:py-24">
				<PrismicRichText field={heading} components={sectionHeading} />
				<div className="grid gap-4 md:grid-cols-3">
					{doors.map((door, i) => (
						<Unlockable key={i} index={i} litClass={line(door.line).border} className="rounded-3xl border-2 bg-pg-panel">
							<PrismicNextLink
								field={door.cta}
								className="flex h-full min-h-60 flex-col gap-3.5 p-7 text-white"
							>
								<span className="flex items-center justify-between gap-4">
									<Roundel value={door.line} />
									{(locked_label || unlocked_label) && (
										<UnlockLabel index={i} locked={locked_label ?? ""} unlocked={unlocked_label ?? ""} />
									)}
								</span>
								<span className="type-display text-5xl">{door.heading}</span>
								<span className="leading-relaxed text-pg-mist">
									<PrismicRichText field={door.description} components={{ paragraph: ({ children }) => <span>{children}</span> }} />
								</span>
								{prismic.isFilled.link(door.cta) && door.cta.text && <span className="mt-auto font-bold">{door.cta.text} →</span>}
							</PrismicNextLink>
						</Unlockable>
					))}
				</div>
			</Container>
		</section>
	);
}
