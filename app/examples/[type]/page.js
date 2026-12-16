import { notFound } from 'next/navigation';
import Preview from '../../preview/[id]/preview';
import { examples } from '../../../lib/examples';
export default async function Example({ params }) {
  const { type } = await params;
  if (!Object.hasOwn(examples, type)) notFound();
  return <Preview draft={{ ...examples[type], items: [] }} example/>;
}
