import Link from 'next/link';
import { notFound } from 'next/navigation';
import { preparePostContent } from '../../../lib/blog-content';
import { firstPostItemList, getAllPosts, getPostBySlug, getRelatedPosts } from '../../../lib/wordpress';
import { siteOrigin } from '../../../lib/site-url';
import { JsonLd } from '../../json-ld';
import { formatBlogDate } from '../components';
import { BlogInteractions } from '../tracking';

export const revalidate = 3600;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map(post => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: 'Article not found | Hawk Horizon Blog', robots: { index: false, follow: true } };

  const origin = siteOrigin();
  const canonical = new URL(`/blog/${post.slug}`, origin).toString();
  const title = post.seoTitle || post.title;
  const description = post.description || post.excerpt;
  const image = post.featuredImage || new URL('/og.png', origin).toString();
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      type: 'article',
      url: canonical,
      siteName: 'Hawk Horizon Apps',
      title,
      description,
      publishedTime: post.date,
      modifiedTime: post.modified,
      authors: ['Hawk Horizon Team'],
      images: [{ url: image, alt: post.featuredImageAlt || post.title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  };
}

function ArticleSchema({ post, content, origin }) {
  const canonical = `${origin}/blog/${post.slug}`;
  const category = post.categories[0];
  const schema = [
    {
      '@type': 'BlogPosting',
      '@id': `${canonical}#article`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      headline: post.seoTitle || post.title,
      description: post.description || post.excerpt,
      image: post.featuredImage ? [post.featuredImage] : [`${origin}/og.png`],
      datePublished: post.date,
      dateModified: post.modified,
      author: { '@type': 'Organization', name: post.author, url: `${origin}/#organization` },
      publisher: {
        '@type': 'Organization',
        name: 'Hawk Horizon Apps',
        url: origin,
        logo: { '@type': 'ImageObject', url: `${origin}/brand/logo-dark.png` },
      },
      articleSection: category?.name,
      wordCount: content.wordCount || post.wordCount,
      timeRequired: `PT${post.readingTime}M`,
      inLanguage: 'en-US',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
        ...(category ? [{
          '@type': 'ListItem',
          position: 3,
          name: category.name,
          item: `${origin}/blog/category/${category.slug}`,
        }] : []),
        {
          '@type': 'ListItem',
          position: category ? 4 : 3,
          name: post.title,
          item: canonical,
        },
      ],
    },
  ];
  const comparison = firstPostItemList(post, origin);
  if (comparison) schema.push(comparison);
  if (content.faqs.length) {
    schema.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: content.faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }
  return <JsonLd data={schema}/>;
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [content, related, origin] = await Promise.all([
    Promise.resolve(preparePostContent(post.content)),
    getRelatedPosts(post),
    Promise.resolve(siteOrigin()),
  ]);
  const category = post.categories[0];

  return <>
    <ArticleSchema post={post} content={content} origin={origin}/>
    <main className="blog-post-page" data-blog-post={post.slug}>
      <div className="blog-post-container">
        <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span><Link href="/blog">Blog</Link>
          {category && <><span>/</span><Link href={`/blog/category/${category.slug}`}>{category.name}</Link></>}
        </nav>

        <header className="blog-post-hero">
          {category && <Link className="blog-post-category" href={`/blog/category/${category.slug}`}>{category.name}</Link>}
          <h1>{post.title}</h1>
          <p className="blog-post-deck">{post.excerpt}</p>
          <div className="blog-post-byline">
            <span>By {post.author}</span>
            <span>Published {formatBlogDate(post.date)}</span>
            <span>Updated {formatBlogDate(post.modified)}</span>
            <span>{post.readingTime} min read</span>
          </div>
        </header>

        <figure className="blog-feature-image">
          <img src={post.featuredImage || '/og.png'} alt={post.featuredImageAlt || post.title} fetchPriority="high"/>
        </figure>

        <p className="blog-disclosure">Pricing and feature details were checked against provider information at the date shown. Plans can change; confirm current terms directly with each provider.</p>

        <div className="blog-post-layout">
          <BlogInteractions topic={post.slug} headings={content.headings}/>
          <article id="blog-article" className="blog-content" data-blog-topic={post.slug}>
            <div dangerouslySetInnerHTML={{ __html: content.html }}/>
            <section className="blog-end-cta" aria-label="Build your app">
              <div>
                <h2>Ready to see your business as an app?</h2>
                <p>Explore a free, working preview or talk through your idea with our team.</p>
              </div>
              <div className="blog-cta-actions">
                <Link className="blog-button blog-button-light" href="/build" data-cta="blog_post_end_build">Build my app free</Link>
                <Link className="blog-button blog-button-outline" href="/contact" data-cta="blog_post_end_contact">Talk to an expert</Link>
              </div>
            </section>
            <section className="blog-author-box" aria-label="About the author">
              <img src="/brand/mark-dark.png" alt="" width="58" height="58" loading="lazy"/>
              <div>
                <h2>Hawk Horizon Team</h2>
                <p>We help small businesses explore, plan, and build mobile apps around the way they work.</p>
              </div>
            </section>
          </article>
        </div>

        {related.length > 0 && <section className="blog-related" aria-label="Related articles">
          <h2>Related guides</h2>
          <div className="blog-grid">{related.map(item => <article className="blog-card" key={item.id}>
            <Link className="blog-card-image" href={`/blog/${item.slug}`}>
              <img src={item.featuredImage || '/og.png'} alt={item.featuredImageAlt || item.title} loading="lazy" decoding="async"/>
            </Link>
            <div className="blog-card-copy">
              <div className="blog-card-meta"><span>{formatBlogDate(item.date)}</span></div>
              <h2><Link href={`/blog/${item.slug}`}>{item.title}</Link></h2>
              <p>{item.excerpt}</p>
              <Link className="blog-read-link" href={`/blog/${item.slug}`}>Read article <span aria-hidden="true">→</span></Link>
            </div>
          </article>)}</div>
        </section>}
      </div>
    </main>
  </>;
}
