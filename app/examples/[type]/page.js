import { notFound } from 'next/navigation';
import Preview from '../../preview/[id]/preview';

const examples = {
  coffee: { name: 'Daybreak Coffee', category: 'Coffee shop', color: '#214e43', selected: ['catalog','order','contact'] },
  roofing: { name: 'Ridge & Rafter', category: 'Roofing', color: '#203d65', selected: ['services','projects','quote','leak'] },
  studio: { name: 'Clay House Studio', category: 'Other business', color: '#aa4a32', selected: ['services','booking','contact'] },
};
export default async function Example({ params }) {
  const { type } = await params;
  if (!Object.hasOwn(examples, type)) notFound();
  return <Preview draft={{ ...examples[type], items: [] }} example/>;
}
