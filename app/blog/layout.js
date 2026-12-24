import '../home/home.css';
import '@fontsource-variable/inter';
import './blog.css';
import { SiteHeader } from '../home/interactive';
import { BlogFooter } from './components';
import { BlogRouteTracking } from './tracking';

export const metadata = {
  title: {
    default: 'Hawk Horizon Blog — App Growth & No-Code Insights',
    template: '%s | Hawk Horizon Blog',
  },
  description: 'Practical guides on mobile apps, no-code platforms, and digital tools for small businesses.',
};

export default function BlogLayout({ children }) {
  return <div className="blog-site">
    <SiteHeader variant="blog"/>
    <BlogRouteTracking/>
    {children}
    <BlogFooter/>
  </div>;
}
