import { notFound, redirect } from 'next/navigation';
import { getCategories, getCategoryBySlug, getPosts } from '../../../../../../lib/wordpress';
import { siteOrigin } from '../../../../../../lib/site-url';
import { BlogArchive } from '../../../../components';
import { JsonLd } from '../../../../../json-ld';

export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = (await getCategories()).filter(category => category.count > 0);
  const pages = await Promise.all(categories.map(async category => ({
    slug: category.slug,
    totalPages: (await getPosts({ page: 1, perPage: 100, category: category.id })).totalPages,
  })));
  return pages.flatMap(({ slug, totalPages }) =>
    Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({ slug, page: String(index + 2) })),
  );
}

export async function generateMetadata({ params }) {
  const { slug, page } = await params;
  const category = await getCategoryBySlug(slug);
  const pageNumber = Number(page);
  if (!category) return { title: 'Category not found | Hawk Horizon Blog', robots: { index: false, follow: true } };

  const origin = siteOrigin();
  const basePath = `/blog/category/${category.slug}`;
  const canonical = new URL(pageNumber === 1 ? basePath : `${basePath}/page/${pageNumber}`, origin).toString();
  return {
    title: { absolute: `${category.name} Guides — Page ${pageNumber} | Hawk Horizon Blog` },
    description: `Browse ${category.name.toLowerCase()} guides and comparisons for small businesses.`,
    alternates: { canonical },
    robots: { index: pageNumber > 1 ? false : category.count > 0, follow: true },
  };
}

export default async function BlogCategoryPageNumber({ params }) {
  const { slug, page } = await params;
  const pageNumber = Number(page);
  if (!Number.isInteger(pageNumber) || pageNumber < 1) notFound();
  if (pageNumber === 1) redirect(`/blog/category/${slug}`);

  const [category, categories] = await Promise.all([getCategoryBySlug(slug), getCategories()]);
  if (!category || category.count === 0) notFound();

  const { posts, totalPages } = await getPosts({ page: pageNumber, category: category.id });
  if (pageNumber > totalPages) notFound();
  const origin = siteOrigin();
  const basePath = `/blog/category/${category.slug}`;
  const schema = [{
    '@type': 'ItemList',
    '@id': `${origin}${basePath}/page/${pageNumber}#articles`,
    name: `${category.name} guides, page ${pageNumber}`,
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
    <JsonLd data={schema}/>
    <BlogArchive
      posts={posts}
      categories={categories}
      page={pageNumber}
      totalPages={totalPages}
      title={`${category.name} guides`}
      description={`Browse practical ${category.name.toLowerCase()} advice and comparisons for small businesses.`}
      activeCategory={category}
      basePath={basePath}
    />
  </>;
}
