import { Clock3, FileDown, Mail, Phone } from "lucide-react";
import { Blocks, FAQ, Sources, Steps } from "./common";
import Directory from "./directory";
import { Quote } from "./quote";
import { routes, type PageData } from "@/lib/catalog";
import { contacts, tel } from "@/lib/contacts";
import type { Guidance } from "@/lib/guidance";

function GuideTable({comparison}:{comparison:NonNullable<Guidance["comparison"]>}){
  const {title,columns,rows}=comparison;
  return <section className="comparison"><h2>{title}</h2>
    <div className="table-wrap" role="region" aria-label={title} tabIndex={0}>
      <table aria-label={title}>
        <thead><tr>{columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.map(([name,...values])=><tr key={name}><th scope="row">{name}</th>
          {values.map(v=><td key={v}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </section>
}

function Resources({page}:{page:PageData}){
  const forms:Record<string,[string,string][]> = {
    WES:[["wes_new.pdf","WES records request (2022)"],["WES.pdf","WES records request (2015)"]],
    ICAS:[["ICAS.pdf","ICAS records request"]],
    IQAS:[["IQAS.pdf","IQAS records request"]],
    Oman:[["2f801be20cc0359ce9dfc8b706e17179_Oman_pcc_application_form.pdf","Oman PCC application"]],
  };
  const downloads=forms[page.group==="PCC"&&page.path.includes("oman")?"Oman":page.group];
  return downloads?<section className="resources">
    <h2>Reference forms</h2>
    <p>These are archived copies. Confirm the current form and submission address with the issuing organisation before applying.</p>
    {downloads.map(([file,title])=><a className="text-link" key={file} href={"/cms/uploads/"+file} download><FileDown/>{title} · PDF</a>)}
  </section>:null
}

const headings:Record<string,string>={
  "HRD":"Select a state", "Countries":"Where was your document issued?", "Embassy":"Choose an embassy",
  "Certificates":"Choose your certificate", "Visa":"Select a destination", "PCC":"Choose the issuing country",
  "Services":"All services","WES":"Where did you study?","IQAS":"Where did you study?","ICAS":"Where did you study?",
};

export function Service({page,info}:{page:PageData;info:Guidance}){
  const parent=page.path.split("/").length===2;
  const dir=page.links.length>0&&<Directory title={parent&&headings[page.group]||"Related services"} items={page.links}/>;
  const body=page.blocks.length>0&&<section className="details-body">
    {page.blocks[0].type!=="h2"&&<h2>Service details</h2>}
    {["HRD","MEA","PCC","Visa","Embassy","Apostille","WES","UAE Business"].includes(page.group)&&
      <p className="notice">This DCS guide includes earlier requirements and estimates. Confirm current fees, forms and timing with the relevant authority before sending originals.</p>}
    <Blocks items={page.blocks}/>
  </section>;
  return <>
    <div className="wrap service-layout">
      <article>
        {parent&&dir}
        {info.comparison&&<GuideTable comparison={info.comparison}/>}
        {body}
        <Resources page={page}/>
        <FAQ info={info}/>
        <Sources info={info}/>
        {!parent&&dir}
      </article>
      <aside className="service-aside">
        <div className="time"><Clock3/><h2>Turnaround</h2><p>{info.turnaround}</p></div>
        <div className="contact-panel">
          <h2>Ask a specialist</h2>
          <p>Get a checklist and a cost estimate for your documents.</p>
          <a href={tel(contacts.india)}><Phone/>{contacts.india}<small>India</small></a>
          <a href={tel(contacts.uae)}><Phone/>{contacts.uae}<small>UAE</small></a>
          <a href={"mailto:"+contacts.email}><Mail/>{contacts.email}</a>
          <Quote label="Request a Quote" service={page.title}/>
        </div>
      </aside>
    </div>
    {(page.path===routes.certificates||page.path===routes.services)&&<Steps/>}
  </>
}
