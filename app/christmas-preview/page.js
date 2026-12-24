import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '../home/home.css';
import '../app/generated.css';
import './preview.css';
import { AppPhone } from '../home/phones';
import { INDUSTRIES, resolveIndustry } from '../../lib/templates';

export const metadata = { robots: { index: false, follow: false } };

export default async function ChristmasPreview({ searchParams }) {
  const params = await searchParams;
  const industry = resolveIndustry(typeof params?.industry === 'string' ? params.industry : 'restaurant');
  const name = typeof params?.name === 'string' ? params.name.slice(0, 60) : '';
  return <main className="christmas-preview-page"><AppPhone industry={industry} name={name} detail={[INDUSTRIES[industry].label]} eager/></main>;
}
