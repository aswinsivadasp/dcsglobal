"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Globe2, Mail, MapPin, Menu, Phone, Search, X } from "lucide-react";
import { contacts,tel,wa } from "@/lib/contacts";
import { routes, countryMenu, menu } from "@/lib/catalog";
import { matchesQuery, type SearchEntry } from "@/lib/search";
import { Flag, WhatsApp } from "./marks";
import { Quote } from "./quote";

export function TopBar(){
  return <div className="topbar"><div className="wrap">
    <a href={tel(contacts.india)}><Flag country="IN"/>{contacts.india}</a>
    <a href={tel(contacts.uae)}><Flag country="AE"/>{contacts.uae}</a>
    <a className="bar-mail" href={"mailto:"+contacts.email}><Mail/>{contacts.email}</a>
    <a className="bar-branches" href="/contact-us#branches"><MapPin/>Our Branches</a>
    <a className="bar-chat" target="_blank" rel="noreferrer" href={wa(contacts.whatsapp)}><WhatsApp/>WhatsApp</a>
  </div></div>
}

function SiteSearch(){
  const box=useRef<HTMLDialogElement>(null);
  const [query,change]=useState("");
  const [hits,setHits]=useState<SearchEntry[]>();
  const [failed,setFailed]=useState(false);
  async function show(){
    change("");setFailed(false);
    box.current?.showModal();
    box.current?.querySelector("input")?.focus();
    if (hits) return;
    try {
      const response = await fetch("/search-index.json");
      if (!response.ok) throw new Error("Search index unavailable");
      const entries = await response.json();
      if (!Array.isArray(entries)) throw new Error("Invalid search index");
      setHits(entries);
    } catch {
      setFailed(true);
    }
  }
  const matches = hits?.filter(matchesQuery(query));
  let status = "Quick links";
  if (failed) status = "Search unavailable. Browse services below.";
  else if (!matches) status = "Searching…";
  else if (query.trim()) {
    status = matches.length === 1 ? "1 result" : matches.length + " results";
    if (!matches.length) status = "No results. Try a different service or country.";
  }
  return <>
    <button aria-label="Search website" className="icon-btn search-btn" onClick={show}><Search/></button>
    <dialog className="modal search-box" aria-label="Search website" ref={box} onClick={e=>{if(e.target===e.currentTarget)box.current?.close()}}>
      <div className="modal-body">
        <button className="icon-btn close" aria-label="Close search" onClick={()=>box.current?.close()}><X/></button>
        <h2>Search DCS</h2>
        <label className="control"><Search/><input type="search" placeholder="Try UAE, degree, WES or visa" aria-label="Search services and countries" value={query} onChange={e=>change(e.target.value)}/></label>
        <p className="hint" role="status">{status}</p>
        <div className="results">
          {(failed?[{path:"/services",title:"All services"}]:query.trim()?matches:hits?.slice(0,12))?.map(hit=><Link prefetch={false} key={hit.path} href={hit.path} onClick={()=>box.current?.close()}>{hit.title}<ArrowRight size={16}/></Link>)}
        </div>
      </div>
    </dialog>
  </>
}

export function Navigation(){
  const path=usePathname();
  const [active,toggle]=useState("");
  const [mobile,expand]=useState(false);
  const header=useRef<HTMLElement>(null);
  function close(){toggle("");expand(false)}
  useEffect(()=>{
    const onClick=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))close()};
    document.addEventListener("pointerdown",onClick);
    return ()=>document.removeEventListener("pointerdown",onClick);
  },[]);
  useEffect(()=>{close()},[path]);
  useEffect(() => {
    if (mobile) header.current?.querySelector<HTMLAnchorElement>("#navigation a")?.focus({preventScroll:true});
  }, [mobile]);
  function dismissMenu() {
    if (!active && !mobile) return;
    const trigger = active || "navigation";
    header.current?.querySelector<HTMLButtonElement>(`button[aria-controls="${trigger}"]`)?.focus();
    if (active) toggle("");
    else expand(false);
  }
  const item=(label:string,href:string)=><Link className="nav-item" aria-current={path===href?"page":undefined} onClick={close} href={href}>{label}</Link>;
  const trigger=(label:string)=><button className="nav-item" aria-controls={label} aria-expanded={active===label} onClick={()=>toggle(active===label?"":label)}>{label}<ChevronDown size={16}/></button>;
  const row=([name,href]:string[])=><Link key={href} href={href} prefetch={false} onClick={close}>{name}</Link>;
  return <header className="site-head" ref={header} onKeyDown={e=>{if(e.key==="Escape")dismissMenu()}} onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))close()}}>
    <div className="wrap main-nav">
      <Link className="brand" onClick={close} href="/"><Image src="/images/dcs.png" alt="DCS Global Services home" width={323} height={94} unoptimized loading="eager"/></Link>
      <nav className={mobile?"links show":"links"} id="navigation" aria-label="Main">
        {item("Home","/")}
        {trigger("Services")}
        <div id="Services" hidden={active!=="Services"} className="drop mega">
          <div className="menu-grid">{menu.map(group=><div key={group.label}><strong>{group.label}</strong>{group.items.map(row)}</div>)}</div>
          <Link className="text-link" href={routes.services} onClick={close}>View all services <ArrowRight/></Link>
        </div>
        {trigger("Countries")}
        <div id="Countries" hidden={active!=="Countries"} className="drop countries">
          <strong><Globe2 size={18}/> Gulf embassies</strong>
          {countryMenu.map(row)}
          <Link className="text-link" onClick={close} href={routes.countries}>All countries <ArrowRight/></Link>
        </div>
        {item("About Us",routes.about)}{item("News",routes.news)}{item("Contact Us",routes.contact)}
      </nav>
      <div className="nav-controls" onFocus={close} onClick={close}><SiteSearch/><Quote/></div>
      <button aria-label={mobile?"Close navigation":"Open navigation"} aria-controls="navigation" aria-expanded={mobile} onClick={()=>{expand(!mobile);toggle("")}} className="icon-btn mobile-toggle">{mobile?<X/>:<Menu/>}</button>
    </div>
  </header>
}

export function FloatingContact(){
  const [visible,show]=useState(false);
  return <aside className="quick-contact" aria-label="Quick contact" onKeyDown={e=>{if(e.key==="Escape")show(false)}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))show(false)}}>
    <button aria-expanded={visible} className="call-action" onClick={()=>show(!visible)} aria-label="Call DCS">{visible?<X/>:<Phone size={22}/>}</button>
    {visible && <div className="phones">
      <strong>Speak to our team</strong>
      <a href={tel(contacts.india)}><Flag country="IN"/>{contacts.india}</a>
      <a href={tel(contacts.uae)}><Flag country="AE"/>{contacts.uae}</a>
    </div>}
    <a aria-label="Chat on WhatsApp" href={wa(contacts.whatsapp)} target="_blank" rel="noreferrer"><WhatsApp size={32}/></a>
  </aside>
}
