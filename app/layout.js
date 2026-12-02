import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import './style.css';
export const metadata = {
  metadataBase: new URL(process.env.HAWKS_URL || 'http://localhost:3000'),
  title: 'Hawks | Build an interactive app preview',
  description: 'Describe your business and explore a free, interactive mobile app preview.',
};
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}

import './hawks.css';

import './reference.css';

import './landing.css';

import './polish.css';
