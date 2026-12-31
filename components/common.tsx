import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, FileCheck2, Landmark, MessagesSquare, Plus, Send, Stamp } from "lucide-react";
import type { PageData, Block } from "@/lib/catalog";
import type { Guidance } from "@/lib/guidance";
import { graph } from "@/lib/seo";
import { routes } from "@/lib/catalog";

export function Schema({page,info}:{page:PageData;info?:Guidance}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:graph(page,info)}}/>;
}

export function Blocks({items}:{items:Block[]}){
  const groups:Block[][]=[];
  for(const item of items){
    if(item.type==="li" && groups.at(-1)?.[0].type==="li")groups.at(-1)!.push(item);
    else groups.push([item]);
  }
  return <div className="prose">{groups.map((list,i)=>{
    const {type,text}=list[0];
    if(type==="li") return <ul className={list.length>=15?"long-list":undefined} key={i}>{list.map((b,j)=><li key={j}>{b.text}</li>)}</ul>;
    if(type==="h2") return <h2 key={i}>{text}</h2>;
    if(type==="h3") return <h3 key={i}>{text}</h3>;
    if(type==="quote")return <blockquote key={i}>{text}</blockquote>;
    return <p key={i}>{text}</p>
  })}</div>
}

export function FAQ({info}:{info:Guidance}){
  return <section id="faq" className="faq" data-reveal>
    <h2>Frequently Asked Questions</h2>
    {info.faqs.map(({question,answer})=><details key={question}>
      <summary><h3>{question}</h3><Plus/></summary><p>{answer}</p>
    </details>)}
  </section>
}

export function Steps(){
  const steps=[
    {icon:MessagesSquare,title:"Tell us your plans",copy:"Share the document type, where it was issued and where you’ll use it."},
    {icon:FileCheck2,title:"Review your quote",copy:"Check the required paperwork, fees and estimated turnaround with DCS."},
    {icon:Stamp,title:"Get it attested",copy:"DCS coordinates the checks and stamps required by the relevant authorities."},
    {icon:Send,title:"Receive your documents",copy:"Confirm collection or delivery arrangements for your completed documents."}
  ];
  return <section className="section timeline" id="process" data-reveal><div className="wrap">
    <div className="section-heading"><div><p className="eyebrow">The process</p><h2>How Attestation Works</h2></div>
    <Link className="text-link" href={routes.certificates}>Certificate guide <ArrowRight/></Link></div>
    <ol>{steps.map(({icon:Icon,title,copy},i)=><li key={title}>
      <div><Icon/><span>0{i+1}</span></div><h3>{title}</h3><p>{copy}</p>
    </li>)}</ol>
    <div className="authorities"><span><BadgeCheck/>Experience with</span>
      <Link href={routes.hrd}>State HRD</Link><Link href={routes.mea}>MEA India</Link>
      <Link href={routes.embassy}><Landmark/>Embassies &amp; consulates</Link><Link href={routes.more}>MOFA</Link>
    </div>
  </div></section>
}

export function Sources({info}:{info:Guidance}){
  if(!info.sources.length)return null;
  return <section className="sources"><h2>Official resources</h2>{info.sources.map(({url,title})=>
    <a key={url} href={url} target="_blank" rel="noreferrer">{title}<ArrowUpRight size={17}/></a>)}
  </section>
}
