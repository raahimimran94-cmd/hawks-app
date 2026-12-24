import { notFound, redirect } from 'next/navigation';
import { getCategories, getPosts } from '../../../../lib/wordpress';
import { BlogArchive, BlogCardItemList } from '../../components';
import { JsonLd } from '../../../json-ld';
import { siteOrigin } from '../../../../lib/site-url';

export const revalidate = 3600;

export async function generateStaticParams() {
  const { totalPages } = await getPosts({ page: 1, perPage: 100 });
  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({ page: String(index + 2) }));
}

export async function generateMetadata({ params }) {
  const { page } = await params;
  const pageNumber = Number(page);
  const canonical = pageNumber === 1 ? '/blog' : `/blog/page/${pageNumber}`;
  const origin = siteOrigin();
  return {
    title: { absolute: `Small Business App & No-Code Guides — Page ${pageNumber} | Hawk Horizon Blog` },
    description: 'Browse practical guides to choosing app builders, planning a mobile app, and growing a small business.',
    alternates: { canonical: new URL(canonical, origin).toString() },
    robots: { index: pageNumber > 1, follow: true },
  };
}

export default async function BlogPageNumber({ params }) {
  const { page } = await params;
  const pageNumber = Number(page);
  if (!Number.isInteger(pageNumber) || pageNumber < 1) notFound();
  if (pageNumber === 1) redirect('/blog');

  const [{ posts, totalPages }, categories] = await Promise.all([
    getPosts({ page: pageNumber }),
    getCategories(),
  ]);
  if (pageNumber > totalPages) notFound();

  const origin = siteOrigin();
  const schemas = [{
    '@type': 'ItemList',
    '@id': `${origin}/blog/page/${pageNumber}#articles`,
    name: `Hawk Horizon Blog articles, page ${pageNumber}`,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    numberOfItems: posts.length,
    itemListElement: posts.map((post, index) => ({
      '@type': 'ListItem',
      position: (pageNumber - 1) * 12 + index + 1,
      url: `${origin}/blog/${post.slug}`,
      name: post.title,
    })),
  }];

  return <>
    <JsonLd data={schemas}/>
    <BlogArchive
      posts={posts}
      categories={categories}
      page={pageNumber}
      totalPages={totalPages}
      title="Ideas to help your business grow"
      description="Browse the latest practical guides from Hawk Horizon."
    />
  </>;
}
