import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './style.css';
import './email-link.css';
import { siteOrigin } from '../lib/site-url';
import MetaPixel from './meta-pixel';
export const metadata = {
  metadataBase: new URL(siteOrigin()),
  title: 'Hawk Horizon Apps | Build your app',
  description: 'Describe your business and get a free, interactive mobile app you can install.',
};
export default function Layout({ children }) {
  const pixelId = process.env.META_PIXEL_ID;
  return (
    <html lang="en">
      <body>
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
