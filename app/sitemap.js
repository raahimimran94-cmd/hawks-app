import { siteOrigin } from '../lib/site-url';
import { examples } from '../lib/examples';

const publicPaths = [
  '/',
  '/build',
  '/contact',
  ...Object.keys(examples).map(type => '/examples/' + type),
];

export default function sitemap() {
  const origin = siteOrigin();
  return publicPaths.map(path => ({
    url: new URL(path, origin).toString(),
  }));
}
