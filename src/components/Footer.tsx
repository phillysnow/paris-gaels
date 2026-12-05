import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { Link as PrismicNextLink } from "@/components/Link";

import { SocialIcon } from "./SocialIcon";

export function Footer({ settings }: { settings: Content.SettingsDocument | null }) {
	const data = settings?.data;

	return (
		<footer className="border-t border-pg-rule bg-pg-night">
			<div className="mx-auto flex max-w-(--container-site) flex-col gap-8 px-5 py-12 md:flex-row md:items-end md:justify-between md:px-10">
				<p className="type-display text-4xl md:text-5xl">{data?.footer_tagline || "Allez les Gaels."}</p>
				<div className="flex flex-col gap-4 text-sm text-pg-mist-2 md:items-end">
					<div className="flex flex-wrap items-center gap-4">
						{data?.contact_email && (
							<a href={`mailto:${data.contact_email}`} className="font-semibold text-white hover:text-pg-red-soft">
								{data.contact_email}
							</a>
						)}
						{data?.social_links.filter(prismic.isFilled.link).map((link) => (
							<PrismicNextLink
								key={link.key ?? link.text}
								field={link}
								aria-label={link.text}
								className="flex h-11 w-11 items-center justify-center rounded-full border border-pg-rule-2 text-white transition-colors hover:border-white"
							>
								<SocialIcon name={link.text ?? ""} />
							</PrismicNextLink>
						))}
					</div>
					{data?.footer_note && <p>{data.footer_note}</p>}
				</div>
			</div>
		</footer>
	);
}
