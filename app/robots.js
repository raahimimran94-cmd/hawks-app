import { siteOrigin } from '../lib/site-url';

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/login', '/app/', '/generate/', '/preview/'],
    },
    sitemap: new URL('/sitemap.xml', siteOrigin()).toString(),
  };
}
