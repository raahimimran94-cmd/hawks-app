import { redirect } from 'next/navigation';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import './login.css';
import LoginForm from './form';
import { user, isAdmin } from '../../lib/hawks';
import { demoMode } from '../../lib/demo';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Log in | Hawk Horizon Digital', robots: { index: false } };

export default async function Login() {
  if (await isAdmin(await user())) redirect('/admin');
  return <main className="lg">
    <section className="lg-art">
      <a href="/"><img src="/brand/logo-light.png" alt="Hawk Horizon Digital" className="lg-logo"/></a>
      <div className="lg-copy"><h1>Every idea that walks in, <span>in one place.</span></h1><p>See who&apos;s building apps, where they drop off and how to reach them, then turn them into clients.</p></div>
      <div className="lg-stats"><div><b>Leads</b><span>Live</span></div><div><b>Apps</b><span>Built</span></div><div><b>Phones</b><span>Captured</span></div></div>
      <div className="lg-glow"/>
    </section>
    <section className="lg-form-wrap">
      <div className="lg-form">
        <a href="/" className="lg-mobile-logo"><img src="/brand/logo-dark.png" alt="Hawk Horizon Digital"/></a>
        <p className="lg-kicker">Admin</p>
        <h2>Welcome back</h2>
        <p className="lg-sub">Log in to manage leads and apps.</p>
        {await demoMode() && <p className="lg-demo">Demo mode is on until Supabase is connected.</p>}
        <LoginForm/>
        <a href="/" className="lg-back">← Back to website</a>
      </div>
    </section>
  </main>;
}
