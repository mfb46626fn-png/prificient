import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

// Aynı aracın eski, ikinci adresleri: tek adreste toplanır
const OLD_TOOL_PATHS = ['roas-calculator', 'breakeven-calculator', 'bfcm-planner'];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return OLD_TOOL_PATHS.flatMap((slug) => [
      { source: `/${slug}`, destination: `/tools/${slug}`, permanent: true },
      { source: `/en/${slug}`, destination: `/en/tools/${slug}`, permanent: true },
    ]);
  },
  async headers() {
    return [
      { source: '/fonts/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};

export default withNextIntl(nextConfig);
