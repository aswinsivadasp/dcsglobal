import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpenCheck, Building2, Files, GraduationCap, Landmark, Plane, ShieldCheck, Stamp } from "lucide-react";
import { routes } from "@/lib/catalog";

const services = [
  {title:"Certificate Attestation",text:"Educational, personal and commercial documents for use overseas.",path:routes.certificates,icon:Files},
  {title:"Apostille Services",text:"Authenticate eligible documents for Hague Convention countries.",path:routes.apostille,icon:Stamp},
  {title:"Embassy Attestation",text:"Find the right embassy or consulate for your destination.",path:routes.embassy,icon:Landmark},
  {title:"Visa Stamping",text:"Prepare your paperwork for visa stamping at an embassy.",path:routes.visa,icon:Plane},
  {title:"Police Clearance",text:"Request a police clearance certificate from a Gulf country.",path:routes.pcc,icon:ShieldCheck},
  {title:"WES Verification",text:"Get help arranging official transcripts and academic records.",path:routes.wes,icon:GraduationCap},
  {title:"Delamination",text:"Check your options for removing lamination from a certificate.",path:routes.delamination,icon:BookOpenCheck},
  {title:"UAE Company Formation",text:"Explore mainland, free zone and offshore business setups.",path:routes.business,icon:Building2}
];

export function Services(){
  return <section className="wrap service-section" id="services">
    <div className="section-heading">
      <div><p className="eyebrow">Our expertise</p><h2>Popular Services</h2></div>
      <Link className="text-link" href={routes.services}>View All Services <ArrowRight/></Link>
    </div>
    <div className="cards">
      {services.map(({title,text,path,icon:Icon})=><Link href={path} key={path} className="service-card" prefetch={false} data-reveal>
        <div><span><Icon size={30} strokeWidth={1.7}/></span><ArrowUpRight size={21}/></div>
        <h3>{title}</h3><p>{text}</p>
      </Link>)}
    </div>
  </section>
}
