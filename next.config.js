/**
 * Old WordPress pages that were folded into the one-page homepage.
 * Each entry covers the legacy WP URL and the equivalent path under the new
 * locale prefix, and points at the matching homepage section anchor.
 */
const legacyPageRedirects = [
  // French (WP served FR at the root)
  { paths: ["/entrainements", "/fr/entrainements"], destination: "/fr#Training" },
  { paths: ["/contact-fr", "/fr/contact-fr"], destination: "/fr#Join" },
  { paths: ["/calendrier", "/fr/calendrier"], destination: "/fr" },
  { paths: ["/plan-du-site", "/fr/plan-du-site"], destination: "/fr" },
  // English (WP served EN under /en)
  { paths: ["/en/home"], destination: "/en" },
  { paths: ["/en/training"], destination: "/en#Training" },
  { paths: ["/en/contact-en"], destination: "/en#Join" },
  { paths: ["/en/club-calendar"], destination: "/en" },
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
      return legacyPageRedirects.flatMap(({ paths, destination }) =>
        paths.map((source) => ({ source, destination, permanent: true })),
      );
    },
  };
};

module.exports = nextConfig;
