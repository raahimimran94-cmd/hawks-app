export function organizationSchema({ id, name, url, logo, sameAs }) {
  return {
    '@type': 'Organization',
    '@id': id,
    name,
    url,
    logo,
    sameAs,
  };
}

export function websiteSchema({ id, name, url, organizationId }) {
  return {
    '@type': 'WebSite',
    '@id': id,
    name,
    url,
    publisher: { '@id': organizationId },
  };
}

export function softwareApplicationSchema({ id, url, organizationId, description }) {
  const builderUrl = new URL('/build', url).toString();
  return {
    '@type': 'SoftwareApplication',
    '@id': id,
    name: 'Hawk Horizon AI Mobile App Builder',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: builderUrl,
    description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      url: builderUrl,
    },
    provider: { '@id': organizationId },
  };
}

export function productionServiceSchema({ id, url, organizationId }) {
  return {
    '@type': 'Service',
    '@id': id,
    name: 'Custom mobile app development',
    serviceType: 'Mobile app development',
    description: 'Our product, design and engineering team can build a production app with backend, payments, integrations and app store launch.',
    url: new URL('/#engineering', url).toString(),
    provider: { '@id': organizationId },
  };
}

export function faqSchema(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  };
}
