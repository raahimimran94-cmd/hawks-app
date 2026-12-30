import { siteOrigin } from '../lib/site-url';
import { examples } from '../lib/examples';
import { getAllPosts, getCategories } from '../lib/wordpress';

const publicPaths = [
  '/',
  '/build',
  '/roofing',
  '/roofing/build',
  '/contact',
  '/privacy',
  '/blog',
  ...Object.keys(examples).map(type => '/examples/' + type),
];

export default async function sitemap() {
  const origin = siteOrigin();
  const [posts, categories] = await Promise.all([getAllPosts(), getCategories()]);
  const staticEntries = publicPaths.map(path => ({
    url: new URL(path, origin).toString(),
  }));
  const categoryEntries = categories
    .filter(category => category.count > 0)
    .map(category => ({ url: new URL(`/blog/category/${category.slug}`, origin).toString() }));
  const postEntries = posts.map(post => ({
    url: new URL(`/blog/${post.slug}`, origin).toString(),
    lastModified: new Date(post.modified),
  }));
  return [...staticEntries, ...categoryEntries, ...postEntries];
}
