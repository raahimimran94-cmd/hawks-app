import { plainText } from './blog-content';

const DEFAULT_API_URL = 'https://bouncy-azure-chinchilla-11.hostingersite.com/wp-json/wp/v2';
const FIRST_POST_SLUG = 'best-no-code-app-builders';
const FIRST_POST_METADATA = {
  title: '9 Best No-Code App Builders for Small Business (2027)',
  description: 'The 9 best no-code app builders for small business in 2027, compared: who each is for, what changed this year, and current prices. Free options included.',
  excerpt: 'Who each of the 9 top no-code app builders is really for, what changed this year, and what each one costs right now.',
  imageAlt: 'No-code app builders compared for small businesses',
  readingTime: 13,
  itemList: [
    'Hawk Horizon',
    'Adalo',
    'FlutterFlow',
    'Bubble',
    'Glide',
    'Thunkable',
    'Softr',
    'BuildFire',
    'Appy Pie',
  ],
};

function apiBase() {
  const url = new URL(process.env.WORDPRESS_API_URL || DEFAULT_API_URL);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('WORDPRESS_API_URL must be an HTTP(S) URL without embedded credentials.');
  }
  return url.toString().replace(/\/+$/, '');
}

async function request(path, params = {}) {
  const url = new URL(`${apiBase()}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }

  const response = await fetch(url, { next: { revalidate: 3600 } });
  if (!response.ok) {
    throw new Error(`WordPress API request failed (${response.status}) for ${url.pathname}.`);
  }
  return response;
}

function firstEmbeddedCategory(post) {
  return post._embedded?.['wp:term']?.find(group => group?.[0]?.taxonomy === 'category') || [];
}

export function normalizePost(post) {
  const slug = post.slug || '';
  const fallback = slug === FIRST_POST_SLUG ? FIRST_POST_METADATA : null;
  const seo = post.yoast_head_json || post.rank_math || {};
  const media = post._embedded?.['wp:featuredmedia']?.[0];
  const content = post.content?.rendered || '';
  const categories = firstEmbeddedCategory(post).map(category => ({
    id: category.id,
    name: plainText(category.name || ''),
    slug: category.slug,
  }));
  const title = plainText(post.title?.rendered || '');
  const excerpt = plainText(post.excerpt?.rendered || '');
  const description = plainText(seo.description || post.meta?.description || '');
  const wordCount = plainText(content).split(/\s+/).filter(Boolean).length;

  return {
    id: post.id,
    slug,
    title,
    seoTitle: plainText(seo.title || post.meta?.seo_title || '') || fallback?.title || title,
    description: description || fallback?.description || excerpt,
    excerpt: fallback?.excerpt || excerpt,
    date: post.date,
    modified: post.modified || post.date,
    categories,
    featuredImage: media?.source_url || null,
    featuredImageAlt: plainText(media?.alt_text || '') || fallback?.imageAlt || title,
    author: 'Hawk Horizon Team',
    readingTime: fallback?.readingTime || Math.max(1, Math.ceil(wordCount / 220)),
    wordCount,
    content,
    itemList: fallback?.itemList || null,
  };
}

export async function getPosts({ page = 1, perPage = 12, category } = {}) {
  const response = await request('posts', {
    status: 'publish',
    _embed: 1,
    per_page: perPage,
    page,
    orderby: 'date',
    order: 'desc',
    categories: category,
  });
  const posts = await response.json();
  return {
    posts: posts.map(normalizePost),
    totalPages: Number(response.headers.get('X-WP-TotalPages') || 1),
    total: Number(response.headers.get('X-WP-Total') || posts.length),
  };
}

export async function getAllPosts() {
  const first = await getPosts({ page: 1, perPage: 100 });
  if (first.totalPages <= 1) return first.posts;

  const remaining = await Promise.all(
    Array.from({ length: first.totalPages - 1 }, (_, index) =>
      getPosts({ page: index + 2, perPage: 100 }),
    ),
  );
  return first.posts.concat(...remaining.map(result => result.posts));
}

export async function getPostBySlug(slug) {
  const response = await request('posts', { slug, status: 'publish', _embed: 1 });
  const posts = await response.json();
  return posts.length ? normalizePost(posts[0]) : null;
}

export async function getCategories() {
  const response = await request('categories', { per_page: 100, hide_empty: false });
  const categories = await response.json();
  return categories.map(category => ({
    id: category.id,
    name: plainText(category.name || ''),
    slug: category.slug,
    count: category.count,
  }));
}

export async function getCategoryBySlug(slug) {
  const categories = await getCategories();
  return categories.find(category => category.slug === slug) || null;
}

export async function getRelatedPosts(post, count = 3) {
  const categoryId = post.categories[0]?.id;
  let candidates = [];
  if (categoryId) {
    candidates = (await getPosts({ perPage: count + 1, category: categoryId })).posts;
  }
  if (candidates.filter(candidate => candidate.slug !== post.slug).length < count) {
    candidates = (await getPosts({ perPage: count + 1 })).posts;
  }
  return candidates.filter(candidate => candidate.slug !== post.slug).slice(0, count);
}

export function firstPostItemList(post, origin) {
  if (!post.itemList) return null;
  return {
    '@type': 'ItemList',
    '@id': `${origin}/blog/${post.slug}#comparison`,
    name: 'No-code app builders compared',
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    numberOfItems: post.itemList.length,
    itemListElement: post.itemList.map((name, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
    })),
  };
}
