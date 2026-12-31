import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, ArrowUpRight } from "lucide-react";
import { contacts, tel, socials } from "@/lib/contacts";
import { routes } from "@/lib/catalog";
export function Footer(){
  return <footer className="footer"><div className="wrap">
    <div className="footer-grid">
      <div className="foot-brand">
        <Link href="/"><Image src="/images/dcs-footer.png" unoptimized width={175} height={51} alt="DCS Global Services"/></Link>
        <p>DCS Attestation Services helps students, professionals and businesses prepare documents for use abroad.</p>
      </div>
      <div><strong>Services</strong>
        <Link href={routes.certificates}>Certificate Attestation</Link><Link href={routes.apostille}>Apostille</Link>
        <Link href={routes.visa}>Visa Stamping</Link><Link href={routes.wes}>WES Verification</Link><Link href={routes.services}>View all services</Link>
      </div>
      <div><strong>Company</strong>
        <Link href={routes.about}>About Us</Link><Link href={routes.news}>News</Link><Link href={routes.countries}>Countries</Link>
        <Link href="/contact-us#branches">Global Branches</Link><Link href={routes.contact}>Contact Us</Link>
      </div>
      <div><strong>Get in touch</strong>
        <a href={tel(contacts.india)}><Phone/>{contacts.india}</a><a href={tel(contacts.uae)}><Phone/>{contacts.uae}</a>
        <a href={"mailto:"+contacts.email}><Mail/>{contacts.email}</a>
        <div className="socials">{Object.entries(socials).map(([name,url])=><a key={name} href={url} target="_blank" rel="noreferrer">{name==="twitter"?"X":name} <ArrowUpRight/></a>)}</div>
      </div>
    </div>
    <div className="copyright">© {new Date().getFullYear()} DCS Global Services. All rights reserved.<a href="/sitemap.xml">Sitemap</a></div>
  </div></footer>
}
