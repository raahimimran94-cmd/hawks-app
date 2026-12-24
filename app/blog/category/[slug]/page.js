import { notFound } from 'next/navigation';
import { getCategories, getCategoryBySlug, getPosts } from '../../../../lib/wordpress';
import { BlogArchive, BlogCardItemList } from '../../components';
import { JsonLd } from '../../../json-ld';
import { siteOrigin } from '../../../../lib/site-url';

export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.filter(category => category.count > 0).map(category => ({ slug: category.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: 'Category not found | Hawk Horizon Blog', robots: { index: false, follow: true } };

  const origin = siteOrigin();
  const canonical = new URL(`/blog/category/${category.slug}`, origin).toString();
  const title = `${category.name} Guides`;
  const description = `Practical ${category.name.toLowerCase()} guides and comparisons for small businesses from Hawk Horizon.`;
  return {
    title: { absolute: `${title} | Hawk Horizon Blog` },
    description,
    alternates: { canonical },
    openGraph: { type: 'website', url: canonical, siteName: 'Hawk Horizon Apps', title, description },
    robots: { index: category.count > 0, follow: true, 'max-image-preview': 'large' },
  };
}

export default async function BlogCategoryPage({ params }) {
  const { slug } = await params;
  const [category, categories] = await Promise.all([getCategoryBySlug(slug), getCategories()]);
  if (!category || category.count === 0) notFound();

  const { posts, totalPages } = await getPosts({ page: 1, category: category.id });
  const origin = siteOrigin();
  const categoryPath = `/blog/category/${category.slug}`;
  const schemas = [
    {
      '@type': 'BreadcrumbList',
      '@id': `${origin}${categoryPath}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
        { '@type': 'ListItem', position: 3, name: category.name, item: `${origin}${categoryPath}` },
      ],
    },
    BlogCardItemList(posts, origin, `${category.name} articles`, categoryPath),
  ];

  return <>
    <JsonLd data={schemas}/>
    <BlogArchive
      posts={posts}
      categories={categories}
      page={1}
      totalPages={totalPages}
      title={`${category.name} guides`}
      description={`Practical ${category.name.toLowerCase()} advice and comparisons for small businesses.`}
      activeCategory={category}
      basePath={categoryPath}
    />
  </>;
}
