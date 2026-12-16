import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import { GoogleTagManager } from '@next/third-parties/google';
import './style.css';
import './email-link.css';
import { siteOrigin } from '../lib/site-url';
import { organizationSchema, websiteSchema } from '../lib/schema';
import { brand } from './home/content';
import { JsonLd } from './json-ld';
import MetaPixel from './meta-pixel';

const siteUrl = siteOrigin();
const organizationId = new URL('/#organization', siteUrl).toString();
const globalSchemas = [
  organizationSchema({
    id: organizationId,
    name: brand.name,
    url: siteUrl,
    logo: new URL('/brand/logo-dark.png', siteUrl).toString(),
    sameAs: brand.socials.map(([, , url]) => url),
  }),
  websiteSchema({
    id: new URL('/#website', siteUrl).toString(),
    name: brand.legal,
    url: siteUrl,
    organizationId,
  }),
];

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Hawk Horizon Apps — AI Mobile App Builder for Small Businesses',
    template: '%s | Hawk Horizon Apps',
  },
  description: 'Describe your business and get a free, interactive mobile app you can install.',
  icons: {
    icon: [
      { url: '/media/favicon/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/media/favicon/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/media/favicon/favicon.ico',
    apple: [{ url: '/media/favicon/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
  },
  manifest: '/media/favicon/site.webmanifest',
};
export default function Layout({ children }) {
  const pixelId = process.env.META_PIXEL_ID;
  return (
    <html lang="en">
      <GoogleTagManager gtmId="GTM-WBK99N7G"/>
      <body>
        <JsonLd data={globalSchemas}/>
        {children}
        {/^\d+$/.test(pixelId || '') && (
          <MetaPixel pixelId={pixelId} capiEnabled={Boolean(process.env.META_CAPI_ACCESS_TOKEN)} />
        )}
      </body>
    </html>
  );
}

import './hawks.css';

import './reference.css';

import './landing.css';

import './polish.css';
