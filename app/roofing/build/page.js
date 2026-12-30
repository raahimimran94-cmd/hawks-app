import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '../../build/build.css';
import '../../app/generated.css';
import '../../app/shell.css';
import '../roofing.css';
import BuildFlow from './flow';

export const metadata = {
  title: 'Free Roofing App Builder for US Contractors',
  description: 'Build a roofing app with US roofing services, roof systems, estimates and customer project flows. Answer roofing-specific questions—no coding required.',
  alternates: { canonical: '/roofing/build' },
  openGraph: {
    type: 'website',
    url: '/roofing/build',
    title: 'Free Roofing App Builder for US Contractors | Hawk Horizon Apps',
    description: 'Build a roofing app with US roofing services, roof systems, estimates and customer project flows. Answer roofing-specific questions—no coding required.',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Roofing App Builder for US Contractors | Hawk Horizon Apps',
    description: 'Build a roofing app with US roofing services, roof systems, estimates and customer project flows. Answer roofing-specific questions—no coding required.',
    images: ['/og.png'],
  },
};

export default async function Build({ searchParams }) {
  const { idea, category } = await searchParams;
  return <BuildFlow seed={{ idea: typeof idea === 'string' ? idea.slice(0, 300) : '', category: typeof category === 'string' ? category.slice(0, 40) : '' }}/>;
}
