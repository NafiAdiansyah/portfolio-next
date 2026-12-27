import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.js');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/:locale(id|en)/services',
        destination: '/:locale#services',
        permanent: false,
      },
      {
        source: '/:locale(id|en)/resume',
        destination: '/:locale#resume',
        permanent: false,
      },
      {
        source: '/:locale(id|en)/projects',
        destination: '/:locale#projects',
        permanent: false,
      },
      {
        source: '/:locale(id|en)/contact',
        destination: '/:locale#contact',
        permanent: false,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
