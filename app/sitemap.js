import { siteOrigin } from '../lib/site-url';

const publicPaths = [
  '/',
  '/build',
  '/contact',
  '/examples/coffee',
  '/examples/roofing',
  '/examples/studio',
];

export default function sitemap() {
  const origin = siteOrigin();
  return publicPaths.map(path => ({
    url: new URL(path, origin).toString(),
  }));
}
