/**
 * Absolute origin of the site, used for metadataBase (canonical + hreflang URLs).
 * Set NEXT_PUBLIC_SITE_URL once the production domain is final; on Vercel it
 * otherwise falls back to the project's production domain.
 */
export const siteUrl: string =
	process.env.NEXT_PUBLIC_SITE_URL ??
	(process.env.VERCEL_PROJECT_PRODUCTION_URL
		? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
		: "http://localhost:3000");
