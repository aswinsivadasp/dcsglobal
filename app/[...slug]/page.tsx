import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Branches } from "@/components/branches";
import { Blocks, Schema, Steps } from "@/components/common";
import { Service } from "@/components/service";
import { Quote } from "@/components/quote";
import { WhatsApp } from "@/components/marks";
import { routes, type PageData } from "@/lib/catalog";
import { contacts, tel, wa } from "@/lib/contacts";
import { breadcrumbs, getPage, isService, news, pages, photo } from "@/lib/pages";
import { guidance, type Guidance } from "@/lib/guidance";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams=false;
export function generateStaticParams(){
  return pages.filter(p=>p.path!=="/").map(p=>({slug:p.path.slice(1).split("/")}));
}
type Props = {params:Promise<{slug:string[]}>};
async function resolvePage({params}:Props){
  const {slug}=await params;
  return getPage("/"+slug.join("/"))??notFound();
}
export async function generateMetadata(props:Props){
  return pageMetadata(await resolvePage(props));
}

function Banner({page,info}:{page:PageData;info:Guidance}){
  const picture=photo(page);
  const crumbs=breadcrumbs(page);
  const service=isService(page);
  return <section className="banner">
    <div className="wrap">
      <nav className="crumbs" aria-label="Breadcrumb">
        {crumbs.map(({path,title},i)=>i===crumbs.length-1?<span aria-current="page" key={path}>{title}</span>:
          <Link key={path} href={path}>{title}<ChevronRight/></Link>)}
      </nav>
      <div className="intro">
        <div>
          <p className="eyebrow">{page.group==="News" && page.path!==routes.news?"6 September 2019":"DCS Global Services"}</p>
          <h1>{page.title}</h1>
          <p className="summary">{service?info.summary:page.description}</p>
          {page.group!=="News" && <div className="actions">
            <Quote service={service&&page.path!==routes.services?page.title:undefined} label="Get a Free Quote"/>
            <a className="btn outline" href={wa(contacts.whatsapp,"Hello DCS, I have a question about "+(service?page.title:"document services")+".")} target="_blank" rel="noreferrer"><WhatsApp/>WhatsApp Us</a>
          </div>}
        </div>
        <Image className={"intro-photo "+picture} width={600} height={370} alt="" src={"/images/"+picture+".webp"} sizes="(max-width: 760px) 95vw, 38vw" preload/>
      </div>
    </div>
  </section>
}

function Contact(){
  return <>
    <section className="wrap contact-grid section">
      <div><h2>Call our team</h2>
        <a href={tel(contacts.india)}>India {contacts.india}</a>
        <a href={tel(contacts.indiaAlt)}>India {contacts.indiaAlt}</a>
        <a href={tel(contacts.uae)}>UAE {contacts.uae}</a>
      </div>
      <div><h2>Write to us</h2>
        <a href={"mailto:"+contacts.email}>{contacts.email}</a>
        <a href={"mailto:"+contacts.quoteEmail}>{contacts.quoteEmail}</a>
        <a href={wa(contacts.whatsappAlt)} target="_blank" rel="noreferrer">WhatsApp {contacts.whatsappAlt}</a>
      </div>
      <div><h2>Visiting an office</h2>
        <p>{contacts.hours}</p><a className="text-link" href="#branches">Find your branch <ArrowRight/></a>
      </div>
    </section>
    <Branches/>
  </>
}

function News({page}:{page:PageData}){
  if(page.path!==routes.news)return <article className="wrap section prose article">
    <Blocks items={page.blocks}/><Link href={routes.news} className="text-link">All news <ArrowRight/></Link>
  </article>
  return <div className="wrap section news">
    {news.map(item=><article key={item.path}>
      <Image src={"/images/"+photo(item)+".webp"} alt="" width={600} height={330} sizes="(max-width:760px) 92vw,42vw"/>
      <time dateTime="2019-09-06">6 September 2019</time>
      <h2><Link href={item.path}>{item.title}</Link></h2>
      <p>{item.description}</p>
      <Link className="text-link" href={item.path}>Read article <ArrowRight/></Link>
    </article>)}
  </div>
}

export default async function InnerPage(props:Props){
  const page=await resolvePage(props);
  const info=guidance(page);
  return <>
    <Schema page={page} info={isService(page)?info:undefined}/>
    <Banner page={page} info={info}/>
    {isService(page)?<Service page={page} info={info}/>:page.group==="News"?<News page={page}/>:
      page.path===routes.contact?<Contact/>:
        <>
          <article className="wrap section article"><h2>Who we are</h2><Blocks items={page.blocks}/></article>
          <Steps/>
        </>}
  </>
}
