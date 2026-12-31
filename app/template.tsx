"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
export default function Template({children}:{children:React.ReactNode}){
  const root = useRef<HTMLDivElement>(null);
  const path=usePathname();
  useEffect(()=>{
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.animate([{transform:"translateY(14px)",opacity:.35},{transform:"none",opacity:1}],
           {duration:400,easing:"cubic-bezier(.2,.75,.3,1)"});
        observer.unobserve(entry.target);
      }
    }),{rootMargin:"0px 0px 30px"});
    root.current?.querySelectorAll("[data-reveal]").forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)observer.observe(el)});
    return ()=>observer.disconnect();
  },[path]);
  return <div className="transition" ref={root}>{children}</div>
}
