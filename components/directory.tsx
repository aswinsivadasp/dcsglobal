"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { matchesQuery } from "@/lib/search";
import type { Entry } from "@/lib/catalog";

export default function Directory({items,title}:{items:Entry[];title:string}){
  const [query,filter]=useState("");
  const matches=items.filter(matchesQuery(query));
  return <section className="directory">
    <h2>{title}</h2>
    {items.length>8 && <label className="control"><Search/><input type="search" value={query} onChange={e=>filter(e.target.value)} aria-label={"Search in "+title} placeholder="Search this list"/></label>}
    <div className="directory-grid" aria-live="polite">
      {matches.length?matches.map(item=><Link key={item.path} prefetch={false} href={item.path}>{item.title}<ArrowUpRight/></Link>):<p>No matches. Try a shorter search.</p>}
    </div>
  </section>
}
