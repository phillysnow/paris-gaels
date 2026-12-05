/**
 * Old URLs (the WordPress site and the previous Next.js site) mapped onto the
 * rebuilt site: the homepage game plus one page per audience.
 */
const legacyPageRedirects = [
  // French (WP served FR at the root)
  { paths: ["/entrainements", "/fr/entrainements"], destination: "/fr/jouer" },
  { paths: ["/contact-fr", "/fr/contact-fr"], destination: "/fr#doors" },
  { paths: ["/calendrier", "/fr/calendrier", "/plan-du-site", "/fr/plan-du-site"], destination: "/fr" },
  // English (WP served EN under /en)
  { paths: ["/en/home", "/en/club-calendar"], destination: "/en" },
  { paths: ["/en/training"], destination: "/en/play" },
  { paths: ["/en/contact-en"], destination: "/en#doors" },
  // Previous Next.js site: news and sport pages were retired in the rebuild
  { paths: ["/fr/news", "/fr/sports/:uid"], destination: "/fr/jouer" },
  { paths: ["/en/news", "/en/sports/:uid"], destination: "/en/play" },
];

/**
 * Old WordPress article permalinks were /{yyyy-mm-dd}/{slug}/ (FR) and
 * /en/{yyyy-mm-dd}/{slug}/ (EN). Articles are not part of the rebuilt site, so
 * they land on the homepage of their language.
 */
const date = ":date(\\d{4}-\\d{2}-\\d{2})";
const legacyArticleRedirects = [
  { source: `/${date}/:slug`, destination: "/fr", permanent: true },
  { source: `/fr/${date}/:slug`, destination: "/fr", permanent: true },
  { source: `/en/${date}/:slug`, destination: "/en", permanent: true },
];

/** @type {import('next').NextConfig} */
const nextConfig = async () => {
  return {
    reactStrictMode: true,
    experimental: {
      // Root layout lives under [lang]; this lets app/global-not-found.tsx render 404s server-side.
      globalNotFound: true,
    },
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "images.prismic.io",
          pathname: "/**",
        },
      ],
    },
    async redirects() {
      return [
        ...legacyPageRedirects.flatMap(({ paths, destination }) =>
          paths.map((source) => ({ source, destination, permanent: true })),
        ),
        ...legacyArticleRedirects,
      ];
    },
  };
};

module.exports = nextConfig;
