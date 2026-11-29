"use client";

import { useEffect, useState } from "react";
import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import clsx from "clsx";
import Link from "next/link";
import { PrismicNextImage, PrismicNextLink } from "@prismicio/next";

const SCROLL_SOLID_THRESHOLD_PX = 32;

const navLinkSolid =
	"font-display inline-flex items-center whitespace-nowrap px-2.5 py-2 text-[0.8125rem] font-bold leading-none tracking-wide text-pg-royal antialiased transition-colors duration-150 hover:text-pg-red md:text-[0.9375rem] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-red";

const navLinkOverlay =
	"font-display inline-flex items-center whitespace-nowrap px-2.5 py-2 text-[0.8125rem] font-bold leading-none tracking-wide text-white antialiased transition-colors duration-150 hover:text-white/70 md:text-[0.9375rem] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const localeLinkSolid =
	"inline-flex items-center rounded-full bg-pg-royal px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wide text-white transition-colors duration-150 hover:bg-pg-red focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-red";

const localeLinkOverlay =
	"inline-flex items-center rounded-full bg-white px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wide text-pg-royal transition-colors duration-150 hover:bg-white/90 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-white";

const socialIcons: Record<string, React.ReactNode> = {
	facebook: (
		<svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
			<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
		</svg>
	),
	instagram: (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
			<rect width="20" height="20" x="2" y="2" rx="5" />
			<circle cx="12" cy="12" r="4" />
			<circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
		</svg>
	),
	twitter: (
		<svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
			<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
		</svg>
	),
	x: (
		<svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
			<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
		</svg>
	),
	youtube: (
		<svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
			<path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
		</svg>
	),
	linkedin: (
		<svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
			<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
			<circle cx="4" cy="4" r="2" />
		</svg>
	),
	tiktok: (
		<svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden>
			<path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z" />
		</svg>
	),
	store: (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
			<circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
			<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
		</svg>
	),
};

function SocialIcon({ name }: { name: string }) {
	const key = name.toLowerCase().trim();
	return (socialIcons[key] ?? (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 8v4M12 16h.01" />
		</svg>
	));
}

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
	type SocialLink = prismic.LinkField & { text?: string };
	const socialLinks = data?.social_links as SocialLink[] | undefined;
	const hasSectionLinks = sectionNavItems.length > 0 && Boolean(basePath);
	const hasPrimaryLinks = Boolean(primaryNav?.length);

	const [scrolled, setScrolled] = useState(false);
	const [mobileOpen, setMobileOpen] = useState(false);

	useEffect(() => {
		if (!overlayOnHero) return undefined;
		const onScroll = () => setScrolled(window.scrollY > SCROLL_SOLID_THRESHOLD_PX);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [overlayOnHero]);

	// Close mobile menu on resize past breakpoint
	useEffect(() => {
		const onResize = () => {
			if (window.innerWidth >= 1024) setMobileOpen(false);
		};
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);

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

	const socialIconClass = useOverlayNav
		? "text-white transition-colors duration-150 hover:text-white/50"
		: "text-pg-royal transition-colors duration-150 hover:text-pg-royal/50";

	const burgerClass = useOverlayNav
		? "text-white hover:text-white/70"
		: "text-pg-royal hover:text-pg-red";

	const logoShellClass = clsx(
		"inline-block outline-offset-4 focus-visible:rounded-xs",
		useOverlayNav && "[&_img]:drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]",
	);

	const mobileMenuClass = "border-t border-pg-royal/20 bg-white";

	const mobileSocialIconClass =
		"text-pg-royal transition-colors duration-150 hover:text-pg-royal/50";
	const mobileNavLinkClass =
		"font-display flex items-center whitespace-nowrap px-3 py-3 text-base font-bold leading-none tracking-wide text-pg-royal antialiased transition-colors duration-150 hover:text-pg-red focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-red";

	return (
		<header className={shellClass}>
			{/* Main bar */}
			<div className="mx-auto w-full max-w-content px-4 py-2">
				<div className="flex items-center gap-4 lg:gap-6">
					{/* Logo */}
					<div className="shrink-0">
						<PrismicNextLink href="/" className={logoShellClass}>
							<span className="sr-only">Go to homepage</span>
							{settings && prismic.isFilled.image(data?.header_banner) && (
								<PrismicNextImage
									field={data.header_banner}
									alt=""
									sizes="192px"
									priority
									className="max-h-14 w-auto max-w-[min(100%,12rem)] object-contain md:max-h-16"
								/>
							)}
						</PrismicNextLink>
					</div>

					{/* Desktop nav — hidden on mobile */}
					{(hasSectionLinks || hasPrimaryLinks) && (
						<nav
							aria-label="Main navigation"
							className="hidden flex-1 flex-wrap items-center gap-x-1.5 gap-y-2 lg:flex lg:gap-x-2"
						>
							{hasSectionLinks ? (
								<ul className="flex flex-wrap items-center gap-x-1.5 gap-y-2 md:gap-x-2">
									{sectionNavItems.map(({ anchor }) => (
										<li key={anchor}>
											<Link href={`${basePath}#${anchor}`} className={navLinkClass}>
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
								<ul className="flex flex-wrap items-center gap-x-1.5 gap-y-2 md:gap-x-2">
									{primaryNav!.map((item) => (
										<li key={item.text}>
											<PrismicNextLink field={item.url} className={navLinkClass}>
												{item.text}
											</PrismicNextLink>
										</li>
									))}
								</ul>
							) : null}
						</nav>
					)}

					{/* Right group */}
					<div className="ml-auto flex shrink-0 items-center gap-4">
						{/* Social icons — desktop only */}
						{socialLinks && socialLinks.length > 0 && (
							<nav aria-label="Social links" className="hidden items-center gap-5 lg:flex">
								{socialLinks.map((item) => (
									<PrismicNextLink
										key={item.text}
										field={item}
										aria-label={item.text}
										className={socialIconClass}
									>
										<SocialIcon name={item.text ?? ""} />
									</PrismicNextLink>
								))}
							</nav>
						)}

						{/* Locale switcher — always visible */}
						{locales.length > 0 && (
							<ul className="flex items-center gap-3">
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
						)}

						{/* Burger button — mobile only */}
						{(hasSectionLinks || hasPrimaryLinks || (socialLinks && socialLinks.length > 0)) && (
							<button
								type="button"
								aria-label={mobileOpen ? "Close menu" : "Open menu"}
								aria-expanded={mobileOpen}
								onClick={() => setMobileOpen((v) => !v)}
								className={clsx(
									"inline-flex items-center justify-center rounded-md p-1.5 transition-colors duration-150 lg:hidden focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pg-red",
									burgerClass,
								)}
							>
								{mobileOpen ? (
									<svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
										<path d="M18 6 6 18M6 6l12 12" />
									</svg>
								) : (
									<svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
										<path d="M4 6h16M4 12h16M4 18h16" />
									</svg>
								)}
							</button>
						)}
					</div>
				</div>
			</div>

			{/* Mobile menu panel */}
			{mobileOpen && (
				<div className={clsx("lg:hidden", mobileMenuClass)}>
					<div className="mx-auto w-full max-w-content px-4 py-4">
						{/* Nav links */}
						{(hasSectionLinks || hasPrimaryLinks) && (
							<nav aria-label="Main navigation">
								<ul className="flex flex-col">
									{hasSectionLinks &&
										sectionNavItems.map(({ anchor }) => (
											<li key={anchor}>
												<Link
													href={`${basePath}#${anchor}`}
													className={mobileNavLinkClass}
													onClick={() => setMobileOpen(false)}
												>
													{anchor}
												</Link>
											</li>
										))}
									{hasPrimaryLinks &&
										primaryNav!.map((item) => (
											<li key={item.text}>
												<PrismicNextLink
													field={item.url}
													className={mobileNavLinkClass}
													onClick={() => setMobileOpen(false)}
												>
													{item.text}
												</PrismicNextLink>
											</li>
										))}
								</ul>
							</nav>
						)}

						{/* Social icons */}
						{socialLinks && socialLinks.length > 0 && (
							<nav
								aria-label="Social links"
								className="mt-4 flex flex-wrap items-center gap-5 border-t border-pg-royal/20 pt-4"
							>
								{socialLinks.map((item) => (
									<PrismicNextLink
										key={item.text}
										field={item}
										aria-label={item.text}
										className={mobileSocialIconClass}
									>
										<SocialIcon name={item.text ?? ""} />
									</PrismicNextLink>
								))}
							</nav>
						)}
					</div>
				</div>
			)}
		</header>
	);
}
