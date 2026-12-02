import Builder from '../builder';
import { user } from '../../lib/hawks';

export default async function Chat({ searchParams }) {
  const { idea, category } = await searchParams;
  const account = await user();
  return <Builder seed={{ idea: typeof idea === 'string' ? idea.slice(0,300) : '', category: typeof category === 'string' ? category : '' }} signedIn={Boolean(account)}/>;
}
