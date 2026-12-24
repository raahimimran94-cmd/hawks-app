import { getCategories, getPosts } from '../../lib/wordpress';
import { BlogArchive, BlogCardItemList } from './components';
import { JsonLd } from '../json-ld';
import { siteOrigin } from '../../lib/site-url';

export const revalidate = 3600;

const pageTitle = 'Small Business App & No-Code Guides';
const pageDescription = 'Clear, practical guides to choosing app builders, planning a mobile app, and growing a small business.';

export async function generateMetadata() {
  const origin = siteOrigin();
  return {
    title: { absolute: `${pageTitle} | Hawk Horizon Blog` },
    description: pageDescription,
    alternates: { canonical: new URL('/blog', origin).toString() },
    openGraph: {
      type: 'website',
      url: new URL('/blog', origin).toString(),
      siteName: 'Hawk Horizon Apps',
      title: `${pageTitle} | Hawk Horizon Blog`,
      description: pageDescription,
      images: [{ url: new URL('/og.png', origin).toString(), width: 1200, height: 630, alt: 'Hawk Horizon small business app guides' }],
    },
    twitter: { card: 'summary_large_image', title: pageTitle, description: pageDescription, images: ['/og.png'] },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  };
}

export default async function BlogIndexPage() {
  const [{ posts, totalPages }, categories] = await Promise.all([
    getPosts({ page: 1 }),
    getCategories(),
  ]);
  const origin = siteOrigin();
  const schemas = [
    {
      '@type': 'Blog',
      '@id': `${origin}/blog#blog`,
      url: `${origin}/blog`,
      name: 'Hawk Horizon Blog',
      description: pageDescription,
      publisher: { '@type': 'Organization', name: 'Hawk Horizon Apps', url: origin },
    },
    BlogCardItemList(posts, origin),
  ];

  return <>
    <JsonLd data={schemas}/>
    <BlogArchive
      posts={posts}
      categories={categories}
      page={1}
      totalPages={totalPages}
      title="Ideas to help your business grow"
      description={pageDescription}
    />
  </>;
}
