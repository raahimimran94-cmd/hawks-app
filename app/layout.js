import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './style.css';
import { siteOrigin } from '../lib/site-url';
export const metadata = {
  metadataBase: new URL(siteOrigin()),
  title: 'Hawk Horizon Digital | Build your app',
  description: 'Describe your business and get a free, interactive mobile app you can install.',
};
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

import './hawks.css';

import './reference.css';

import './landing.css';

import './polish.css';
