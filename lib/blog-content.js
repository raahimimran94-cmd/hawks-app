import sanitizeHtml from 'sanitize-html';

const SANITIZE_OPTIONS = {
  allowedTags: [
    'a', 'b', 'blockquote', 'br', 'caption', 'code', 'del', 'details', 'div',
    'em', 'figcaption', 'figure', 'h2', 'h3', 'h4', 'hr', 'i', 'img', 'li',
    'mark', 'ol', 'p', 'pre', 's', 'small', 'span', 'strong', 'sub', 'summary',
    'sup', 'table', 'tbody', 'td', 'th', 'thead', 'time', 'tr', 'u', 'ul',
  ],
  allowedAttributes: {
    '*': ['aria-hidden', 'aria-label', 'class', 'id', 'role'],
    a: ['data-cta', 'href', 'rel', 'target'],
    details: ['open'],
    img: ['alt', 'decoding', 'height', 'loading', 'src', 'width'],
    th: ['colspan', 'rowspan', 'scope'],
    td: ['colspan', 'rowspan'],
    time: ['datetime'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowProtocolRelative: false,
};

export function plainText(value = '') {
  return sanitizeHtml(String(value), { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(value) {
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
}

function escapeAttribute(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function extractFaqs(html) {
  const faqs = [];
  for (const match of html.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)) {
    const summary = match[1].match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
    if (!summary) continue;
    const question = plainText(summary[1]);
    const answer = plainText(match[1].replace(summary[0], ''));
    if (question && answer) faqs.push({ question, answer });
  }
  return faqs;
}

function trackedLinkTransform(tagName, attributes) {
  const next = { ...attributes };
  let href = next.href || '';
  let normalizedPath = href.replace(/^https?:\/\/(?:www\.)?hawkhorizon\.app/i, '');

  if (/^\/real-estate-app-builder(?:[/?#]|$)/i.test(normalizedPath)) {
    href = '/build?category=realestate';
    normalizedPath = href;
    next.href = href;
  }

  if (/^\/build(?:[/?#]|$)/i.test(normalizedPath)) {
    next['data-cta'] = next['data-cta'] || `blog_content_build_${++trackedLinkTransform.buildCount}`;
  } else if (/^\/contact(?:[/?#]|$)/i.test(normalizedPath)) {
    next['data-cta'] = next['data-cta'] || `blog_content_contact_${++trackedLinkTransform.contactCount}`;
  }

  if (/^https?:\/\//i.test(href)) {
    try {
      if (new URL(href).hostname.replace(/^www\./, '') !== 'hawkhorizon.app') {
        next.target = '_blank';
        next.rel = 'nofollow noopener noreferrer';
      }
    } catch {
      delete next.href;
    }
  }
  return { tagName, attribs: next };
}

trackedLinkTransform.buildCount = 0;
trackedLinkTransform.contactCount = 0;

export function preparePostContent(rawHtml = '') {
  trackedLinkTransform.buildCount = 0;
  trackedLinkTransform.contactCount = 0;

  let html = String(rawHtml)
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<nav\b[^>]*class=["'][^"']*\bhh-toc\b[^"']*["'][^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<p\b[^>]*class=["'][^"']*\bhh-meta\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi, '')
    .replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, '');

  const headings = [];
  const usedIds = new Set();
  html = html.replace(/<h([2-4])\b([^>]*)>([\s\S]*?)<\/h\1>/gi, (_, level, attributes, content) => {
    const title = plainText(content);
    if (!title) return '';
    const currentId = attributes.match(/\bid=["']([^"']+)["']/i)?.[1];
    let id = currentId || slugifyHeading(title);
    const baseId = id;
    let suffix = 2;
    while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
    usedIds.add(id);
    headings.push({ id, title, level: Number(level) });
    const remainingAttributes = attributes.replace(/\s+id=["'][^"']*["']/i, '');
    return `<h${level} id="${escapeAttribute(id)}"${remainingAttributes}>${content}</h${level}>`;
  });

  const faqs = extractFaqs(html);
  const sanitized = sanitizeHtml(html, {
    ...SANITIZE_OPTIONS,
    transformTags: { a: trackedLinkTransform },
  });
  const text = plainText(sanitized);

  return {
    html: sanitized,
    headings: headings.filter(heading => heading.level === 2 || heading.level === 3),
    faqs,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}
