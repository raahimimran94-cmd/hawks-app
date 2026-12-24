import Link from 'next/link';
import EmailLink from '../email-link';
import Icon from '../home/icons';
import { brand, footerColumns } from '../home/content';

export function formatBlogDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function footerHref(href) {
  return href.startsWith('#') ? `/${href}` : href;
}

export function BlogFooter() {
  return <footer className="hx-foot2 blog-footer">
    <div className="hx-foot2-in">
      <div className="hx-foot2-top">
        <div className="hx-foot2-brand">
          <Link href="/" aria-label="Hawk Horizon home"><img src="/brand/logo-white.png" alt={brand.legal} width="640" height="152"/></Link>
          <p>Your business, as an app. Describe it in one sentence, watch it build, install it in one tap.</p>
          <Link className="hx-foot2-btn" href="/build" data-cta="blog_footer_build">Build my app <Icon name="arrowRight" size={14}/></Link>
        </div>
        <div className="hx-foot2-cols">
          {footerColumns.map(([heading, links]) => <div key={heading}>
            <p>{heading}</p>
            <ul>{links.map(([label, href]) => <li key={label}><Link href={footerHref(href)}>{label}</Link></li>)}</ul>
          </div>)}
          <div>
            <p>Contact</p>
            <ul>
              <li><a href={brand.phoneHref}>{brand.phone}</a></li>
              <li><EmailLink email={brand.email}>{brand.email}</EmailLink></li>
              <li className="muted">{brand.address}</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="hx-foot2-bottom">
        <p>© {new Date().getFullYear()} {brand.legal}. All rights reserved.</p>
        <nav className="hx-socials" aria-label="Social links">
          {brand.socials.map(([label, icon, href]) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}><Icon name={icon} size={16}/><span>{label}</span></a>)}
        </nav>
      </div>
    </div>
    <div className="hx-foot2-word" aria-hidden="true">HAWK HORIZON</div>
  </footer>;
}

export function BlogCategoryLinks({ categories, activeSlug }) {
  return <nav className="blog-category-nav" aria-label="Blog categories">
    <Link className={!activeSlug ? 'active' : ''} href="/blog">All articles</Link>
    {categories.filter(category => category.count > 0).map(category =>
      <Link className={activeSlug === category.slug ? 'active' : ''} href={`/blog/category/${category.slug}`} key={category.id}>
        {category.name}
      </Link>,
    )}
  </nav>;
}

function BlogCard({ post, featured = false }) {
  return <article className={`blog-card${featured ? ' blog-card-featured' : ''}`}>
    <Link className="blog-card-image" href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}>
      <img src={post.featuredImage || '/og.png'} alt={post.featuredImageAlt || post.title} loading="lazy" decoding="async"/>
    </Link>
    <div className="blog-card-copy">
      <div className="blog-card-meta">
        {post.categories[0] && <Link href={`/blog/category/${post.categories[0].slug}`}>{post.categories[0].name}</Link>}
        <span>{formatBlogDate(post.date)}</span>
      </div>
      <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
      <p>{post.excerpt}</p>
      <Link className="blog-read-link" href={`/blog/${post.slug}`}>Read article <span aria-hidden="true">→</span></Link>
    </div>
  </article>;
}

export function BlogArchive({ posts, categories, page, totalPages, title, description, activeCategory, basePath = '/blog' }) {
  const pageHref = number => {
    if (basePath === '/blog') return number === 1 ? '/blog' : `/blog/page/${number}`;
    return number === 1 ? basePath : `${basePath}/page/${number}`;
  };
  return <main className="blog-main">
    <div className="blog-container">
      <header className="blog-archive-heading">
        <p className="blog-eyebrow">Hawk Horizon insights</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>

      <BlogCategoryLinks categories={categories} activeSlug={activeCategory?.slug}/>

      {posts.length > 0 ? <>
        <section className="blog-featured" aria-label="Featured article">
          <p className="blog-section-label">Featured guide</p>
          <BlogCard post={posts[0]} featured/>
        </section>
        {posts.length > 1 && <section className="blog-grid" aria-label="Latest articles">
          {posts.slice(1).map(post => <BlogCard key={post.id} post={post}/>)}
        </section>}
      </> : <div className="blog-empty">
        <h2>No articles published here yet</h2>
        <p>Check back soon for practical guides from the Hawk Horizon team.</p>
      </div>}

      {totalPages > 1 && <nav className="blog-pagination" aria-label="Article pages">
        {page > 1 && <Link href={pageHref(page - 1)}>← Previous</Link>}
        <span>Page {page} of {totalPages}</span>
        {page < totalPages && <Link href={pageHref(page + 1)}>Next →</Link>}
      </nav>}

      {!activeCategory && <section className="blog-index-cta">
        <div>
          <p className="blog-eyebrow">Your next step</p>
          <h2>See your business as an app.</h2>
          <p>Describe what you do and explore a working app preview, free.</p>
        </div>
        <div className="blog-cta-actions">
          <Link className="blog-button blog-button-light" href="/build" data-cta="blog_index_build">Build my app free</Link>
          <Link className="blog-button blog-button-outline" href="/contact" data-cta="blog_index_contact">Talk to an expert</Link>
        </div>
      </section>}
    </div>
  </main>;
}

export function BlogCardItemList(posts, origin, name = 'Hawk Horizon articles', path = '/blog') {
  return {
    '@type': 'ItemList',
    '@id': `${origin}${path}#articles`,
    name,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    numberOfItems: posts.length,
    itemListElement: posts.map((post, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${origin}/blog/${post.slug}`,
      name: post.title,
    })),
  };
}
