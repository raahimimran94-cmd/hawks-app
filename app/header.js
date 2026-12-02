import Link from 'next/link';
export default function Header({ landing = false, signedIn = false }) {
  return <header className="site-header"><Link className="brand" href="/"><span aria-hidden="true">◢</span> Hawks</Link>
    {landing && <nav aria-label="Main navigation"><a href="#how">How it works</a><a href="#examples">Examples</a><a href="#faq">FAQ</a></nav>}
    {signedIn ? <form action="/api/logout" method="post"><button className="plain">Sign out</button></form> : <Link href="/login">Log in ↗</Link>}
  </header>;
}
