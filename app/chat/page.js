import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import './chat.css';
import Builder from '../builder';
import ChatIntro from './intro';
import { user } from '../../lib/hawks';

export default async function Chat({ searchParams }) {
  const { idea, category } = await searchParams;
  const account = await user();
  return <><ChatIntro/><Builder seed={{ idea: typeof idea === 'string' ? idea.slice(0,300) : '', category: typeof category === 'string' ? category : '' }} signedIn={Boolean(account)}/></>;
}
