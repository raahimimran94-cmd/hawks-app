import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/poppins/800.css';
import '../home/home.css';
import '../app/generated.css';
import './preview.css';
import GeneratedApp from '../app/generated';
import { INDUSTRIES, normalizeApp, resolveIndustry } from '../../lib/templates';

export const metadata = { robots: { index: false, follow: false } };

export default async function ChristmasPreview({ searchParams }) {
  const params = await searchParams;
  const industry = resolveIndustry(typeof params?.industry === 'string' ? params.industry : 'restaurant');
  const name = typeof params?.name === 'string' ? params.name.slice(0, 60) : '';
  const cfg = normalizeApp({ i: industry, n: name, detail: [INDUSTRIES[industry].label] });
  return <main className="christmas-preview-page"><div className="christmas-preview-fit"><div className="hx-app-fit"><GeneratedApp cfg={cfg} splash={false} compact/></div></div></main>;
}
