import Link from "next/link";
export default function NotFound(){
  return <div className="wrap section error"><p className="eyebrow">404</p>
    <h1>Page not found</h1><p>The link may have changed. Browse the directory or ask DCS for help.</p>
    <div className="actions"><Link className="btn red" href="/services">All services</Link><Link className="btn outline" href="/contact-us">Contact us</Link></div>
  </div>
}
