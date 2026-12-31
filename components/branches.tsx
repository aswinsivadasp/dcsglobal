"use client";
import { useState, useEffect } from "react";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";
import { branches, contacts, tel, wa } from "@/lib/contacts";
import { WhatsApp } from "./marks";

export function Branches(){
  const [region,select]=useState("All offices");
  useEffect(()=>{
    const sync=()=>{
      const branch=branches.find(b=>"#"+b.id===location.hash);
      if(branch){
        select("All offices");
        requestAnimationFrame(()=>document.getElementById(branch.id)?.scrollIntoView());
      }
    };
    sync();
    addEventListener("hashchange",sync);
    return ()=>removeEventListener("hashchange",sync);
  },[]);
  return <section id="branches" className="branches section soft" data-reveal>
    <div className="wrap">
      <div className="section-heading"><div><p className="eyebrow">Find an office</p><h2>Global Branches</h2></div></div>
      <div className="switcher" role="group" aria-label="Filter offices by country">
        {["All offices",...new Set(branches.map(b=>b.country))].map(name=><button key={name} aria-pressed={name===region} onClick={()=>select(name)}>{name}</button>)}
      </div>
      <div className="branch-grid" aria-live="polite">
        {branches.filter(b=>region==="All offices"||b.country===region).map(b=>
          <article id={b.id} className="office" key={b.id}>
            <h3><MapPin/>{b.name}<small>{b.country}</small></h3>
            <address>{b.address}{!b.street && ". Message us for the office address."}{b.id==="chennai" && ". Please confirm before visiting."}</address>
            {b.phone && <a href={tel(b.phone)}><Phone/>{b.phone}</a>}
            <a href={"mailto:"+b.emails[0]}><Mail/>{b.emails[0]}</a>
            <div className="branch-actions">
              <a href={wa(b.whatsapp?.[0]??contacts.whatsapp,"Hello DCS, I have an enquiry for the "+b.name+" office.")} target="_blank" rel="noreferrer"><WhatsApp/>{b.whatsapp?"WhatsApp":"DCS WhatsApp"}</a>
              {b.street && <a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(b.address)} target="_blank" rel="noreferrer">View map <ArrowUpRight/></a>}
            </div>
            {(b.emails.length>1 || b.whatsapp) && <details>
              <summary>More contact details</summary>
              {b.emails.slice(1).map(email=><a key={email} href={"mailto:"+email}><Mail/>{email}</a>)}
              {b.whatsapp?.map(n=><a key={n} href={wa(n)} target="_blank" rel="noreferrer"><WhatsApp/>{n}</a>)}
            </details>}
          </article>)}
      </div>
    </div>
  </section>
}
