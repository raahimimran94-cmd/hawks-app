import Link from 'next/link';
import { Logo } from './home/interactive';
export default function Header({ signedIn = false }) {
  return <header className="site-header"><Link className="brand" href="/" aria-label="Hawk Horizon Digital home"><Logo/></Link>
    {signedIn ? <form action="/api/logout" method="post"><button className="plain">Sign out</button></form> : <Link href="/login">Log in</Link>}
  </header>;
}
