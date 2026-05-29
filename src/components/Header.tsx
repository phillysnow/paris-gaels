"use client";

import { useEffect, useState } from "react";
import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import clsx from "clsx";
import Link from "next/link";
import { PrismicNextImage, PrismicNextLink } from "@prismicio/next";

const SCROLL_SOLID_THRESHOLD_PX = 32;

const navLinkSolid =
	"font-display inline-flex items-center whitespace-nowrap px-2.5 py-2 text-[0.8125rem] font-bold leading-none tracking-wide text-pg-royal antialiased transition-colors duration-150 hover:text-pg-red md:text-[0.9375rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-red";

const navLinkOverlay =
	"font-display inline-flex items-center whitespace-nowrap px-2.5 py-2 text-[0.8125rem] font-bold leading-none tracking-wide text-white antialiased transition-colors duration-150 hover:text-white/70 md:text-[0.9375rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const localeLinkSolid =
	"inline-flex items-center rounded-full bg-pg-royal px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wide text-white transition-colors duration-150 hover:bg-pg-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-red";

const localeLinkOverlay =
	"inline-flex items-center rounded-full bg-white px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wide text-pg-royal transition-colors duration-150 hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

interface HeaderProps {
	locales: Array<{ lang: string; lang_name: string; url: string | null }>;
	settings: prismic.PrismicDocument | null;
	sectionNavItems?: { anchor: string }[];
	basePath?: string;
	overlayOnHero?: boolean;
}

export function Header({
	locales = [],
	settings,
	sectionNavItems = [],
	basePath = "",
	overlayOnHero = false,
}: HeaderProps) {
	const data = settings?.data as Content.SiteSettingsDocumentData | undefined;
	const primaryNav = data?.primary_navigation as
		| Array<{ url: prismic.LinkField; text: string }>
		| undefined;
	const hasSectionLinks = sectionNavItems.length > 0 && Boolean(basePath);
	const hasPrimaryLinks = Boolean(primaryNav?.length);

	const [scrolled, setScrolled] = useState(false);

	useEffect(() => {
		if (!overlayOnHero) {
			return undefined;
		}

		const onScroll = () => {
			setScrolled(window.scrollY > SCROLL_SOLID_THRESHOLD_PX);
		};

		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [overlayOnHero]);

	const useOverlayNav = overlayOnHero && !scrolled;
	const navLinkClass = useOverlayNav ? navLinkOverlay : navLinkSolid;
	const localeLinkClass = useOverlayNav ? localeLinkOverlay : localeLinkSolid;

	const shellClass =
		overlayOnHero
			? clsx(
					"fixed inset-x-0 top-0 z-50 w-full transition-[background-color,border-color] duration-300 ease-out",
					scrolled
						? "border-b border-pg-royal bg-white"
						: "border-b border-white bg-transparent",
				)
			: "fixed inset-x-0 top-0 z-50 w-full border-b border-pg-royal bg-white";

	const dividerClass = useOverlayNav
		? "hidden h-5 w-px shrink-0 bg-white/30 sm:block"
		: "hidden h-5 w-px shrink-0 bg-pg-royal/25 sm:block";

	const logoShellClass = clsx(
		"inline-block outline-offset-4 focus-visible:rounded-sm",
		useOverlayNav && "[&_img]:drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]",
	);

	return (
		<header className={shellClass}>
			<div className="mx-auto w-full max-w-content px-4 py-2">
				<div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-6">
					<div className="flex shrink-0 justify-center md:justify-start">
						<PrismicNextLink href="/" className={logoShellClass}>
							<span className="sr-only">Go to homepage</span>
							{settings && prismic.isFilled.image(data?.header_banner) && (
								<PrismicNextImage
									field={data.header_banner}
									alt=""
									className="max-h-14 w-auto max-w-[min(100%,12rem)] object-contain md:max-h-16"
								/>
							)}
						</PrismicNextLink>
					</div>

					<div className="flex min-w-0 flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-end sm:gap-6 lg:gap-8">
						{(hasSectionLinks || hasPrimaryLinks) && (
							<nav
								aria-label="Main navigation"
								className="flex min-w-0 flex-wrap items-center justify-center gap-x-1.5 gap-y-2 sm:justify-end md:gap-x-2"
							>
								{hasSectionLinks ? (
									<ul className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 sm:justify-end md:gap-x-2">
										{sectionNavItems.map(({ anchor }) => (
											<li key={anchor}>
												<Link
													href={`${basePath}#${anchor}`}
													className={navLinkClass}
												>
													{anchor}
												</Link>
											</li>
										))}
									</ul>
								) : null}

								{hasSectionLinks && hasPrimaryLinks ? (
									<span className={dividerClass} aria-hidden="true" />
								) : null}

								{hasPrimaryLinks ? (
									<ul className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 sm:justify-end md:gap-x-2">
										{primaryNav!.map((item) => (
											<li key={item.text}>
												<PrismicNextLink
													field={item.url}
													className={navLinkClass}
												>
													{item.text}
												</PrismicNextLink>
											</li>
										))}
									</ul>
								) : null}
							</nav>
						)}

						{locales.length > 0 ? (
							<div className="flex items-center justify-center sm:justify-end">
								<ul className="flex items-center gap-4">
									{locales.map((locale) => (
										<li key={locale.lang}>
											<PrismicNextLink
												href={locale.url ?? "/"}
												aria-label={`Change language to ${locale.lang_name}`}
												className={localeLinkClass}
											>
												{locale.lang_name}
											</PrismicNextLink>
										</li>
									))}
								</ul>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</header>
	);
}
