import * as prismic from "@prismicio/client";
import type { Content } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";

import { Bounded } from "./Bounded";

interface FooterProps {
  settings: prismic.PrismicDocument | null;
}

export function Footer({ settings }: FooterProps) {
  const data = settings?.data as Content.SiteSettingsDocumentData | undefined;
  type SocialLink = prismic.LinkField & { text?: string };
  const socialLinks = data?.social_links as SocialLink[] | undefined;

  if (!socialLinks?.length) return null;

  return (
    <footer className="border-t border-slate-200 bg-white">
      <Bounded yPadding="sm">
        <nav
          aria-label="Social links"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          {socialLinks.map((item) => (
            <PrismicNextLink
              key={item.text}
              field={item}
              className="text-sm text-pg-ink/60 transition-colors hover:text-pg-ink"
            >
              {item.text}
            </PrismicNextLink>
          ))}
        </nav>
      </Bounded>
    </footer>
  );
}
