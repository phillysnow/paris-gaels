import { Link as PrismicNextLink } from "@/components/Link";
import { PrismicRichText as BasePrismicRichText } from "@prismicio/react";
import type { JSXMapSerializer, PrismicRichTextProps } from "@prismicio/react";

const defaultComponents: JSXMapSerializer = {
  paragraph: ({ children }) => <p className="mb-5 last:mb-0">{children}</p>,
  list: ({ children }) => <ul className="mb-5 flex flex-col gap-3 last:mb-0">{children}</ul>,
  listItem: ({ children }) => (
    <li className="flex gap-3">
      <span aria-hidden className="font-extrabold text-pg-red-soft">
        →
      </span>
      <span>{children}</span>
    </li>
  ),
  oList: ({ children }) => <ol className="mb-5 list-decimal pl-5 last:mb-0">{children}</ol>,
  oListItem: ({ children }) => <li className="mb-1 pl-1">{children}</li>,
  strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
  hyperlink: ({ children, node }) => (
    <PrismicNextLink field={node.data} className="underline decoration-1 underline-offset-3 hover:text-pg-red-soft">
      {children}
    </PrismicNextLink>
  ),
};

type Props = PrismicRichTextProps & { components?: JSXMapSerializer };

export function PrismicRichText({ components, ...props }: Props) {
  return <BasePrismicRichText components={{ ...defaultComponents, ...components }} {...props} />;
}
