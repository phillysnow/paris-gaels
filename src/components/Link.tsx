import { PrismicNextLink } from "@prismicio/next";

import { linkResolver } from "@/lib/locales";

/** PrismicNextLink with the site's locale-aware link resolver (/en-gb/play → /en/play). */
export function Link(props: React.ComponentProps<typeof PrismicNextLink>) {
	return <PrismicNextLink linkResolver={linkResolver} {...props} />;
}
