import GeneratedApp from '../app/generated';
import { normalizeApp } from '../../lib/templates';

export function Phone({ children, className = '' }) {
  return <div className={'hx-phone ' + className}>
    <span className="hx-btn b1"/><span className="hx-btn b2"/><span className="hx-btn b3"/>
    <div className="hx-screen"><div className="hx-notch"/>{children}</div>
  </div>;
}

// A real generated app, scaled to fit the 280×566 marketing phone frame.
export function AppPhone({ industry, className = '' }) {
  return <Phone className={className}>
    <div className="hx-app-fit"><GeneratedApp key={industry} cfg={normalizeApp({ i: industry })} splash={false} compact/></div>
  </Phone>;
}

// Six very different businesses for the scroll showcase.
export const showcaseApps = [
  ['Restaurant', 'restaurant'],
  ['Real estate', 'realestate'],
  ['Gym & fitness', 'gym'],
  ['Beauty salon', 'salon'],
  ['Pet shop', 'petshop'],
  ['Banking & finance', 'finance'],
];
