import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import './chat.css';
import '../app/generated.css';
import ChatIntro from './intro';
import ChatFlow from './flow';

export const metadata = { title: 'Build your app | Hawk Horizon Digital' };

export default async function Chat({ searchParams }) {
  const { idea, category } = await searchParams;
  return <><ChatIntro/><ChatFlow seed={{ idea: typeof idea === 'string' ? idea.slice(0, 300) : '', category: typeof category === 'string' ? category : '' }}/></>;
}
