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
    <footer className="bg-pg-royal">
      <Bounded yPadding="sm">
        <nav
          aria-label="Social links"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          {socialLinks.map((item) => (
            <PrismicNextLink
              key={item.text}
              field={item}
              className="text-sm text-white/50 transition-colors duration-150 hover:text-white"
            >
              {item.text}
            </PrismicNextLink>
          ))}
        </nav>
      </Bounded>
    </footer>
  );
}
