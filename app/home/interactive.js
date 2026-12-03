import { brand } from './content';

// Brand logo (used by the homepage header and app/header.js).
export function Logo({ className = '', light = false }) {
  return <img className={'hx-logo ' + className} src={light ? '/brand/logo-light.png' : '/brand/logo-dark.png'} alt={brand.legal} width="640" height="152"/>;
}
