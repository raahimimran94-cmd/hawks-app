import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import './intro.css';
import './build.css';
import '../app/generated.css';
import '../app/shell.css';
import BuildIntro from './intro';
import BuildFlow from './flow';

export const metadata = {
  title: 'Free AI App Builder for Small Businesses',
  description: 'Create a free, interactive mobile app for your small business with AI. Describe your business and watch your app take shape—no coding required.',
  alternates: { canonical: '/build' },
  openGraph: {
    type: 'website',
    url: '/build',
    title: 'Free AI App Builder for Small Businesses | Hawk Horizon Apps',
    description: 'Create a free, interactive mobile app for your small business with AI. Describe your business and watch your app take shape—no coding required.',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free AI App Builder for Small Businesses | Hawk Horizon Apps',
    description: 'Create a free, interactive mobile app for your small business with AI. Describe your business and watch your app take shape—no coding required.',
    images: ['/og.png'],
  },
};

export default async function Build({ searchParams }) {
  const { idea, category } = await searchParams;
  return <><BuildIntro/><BuildFlow seed={{ idea: typeof idea === 'string' ? idea.slice(0, 300) : '', category: typeof category === 'string' ? category.slice(0, 40) : '' }}/></>;
}
