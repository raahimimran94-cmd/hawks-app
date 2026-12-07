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

export const metadata = { title: 'Build your app | Hawk Horizon Apps', description: 'Answer a few questions and watch your business app being built live. Free, no code.' };

export default async function Build({ searchParams }) {
  const { idea, category } = await searchParams;
  return <><BuildIntro/><BuildFlow seed={{ idea: typeof idea === 'string' ? idea.slice(0, 300) : '', category: typeof category === 'string' ? category.slice(0, 40) : '' }}/></>;
}
