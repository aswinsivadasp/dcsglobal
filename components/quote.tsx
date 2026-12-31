"use client";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, FileText, Globe2, Mail, Phone, X, Zap } from "lucide-react";
import { contacts, wa } from "@/lib/contacts";
import { WhatsApp } from "./marks";

const documents = ["Degree certificate", "School certificate", "Diploma", "University transcript", "Birth certificate", "Marriage certificate", "Experience certificate", "Medical certificate", "Police clearance (PCC)", "Commercial document", "Power of attorney", "Passport / Visa", "Other document"];
const popular = ["United Arab Emirates", "Saudi Arabia", "Qatar", "Kuwait", "Oman", "Bahrain", "India", "Canada", "United States", "United Kingdom", "Australia"];
const other = "Afghanistan|Algeria|Angola|Argentina|Armenia|Austria|Azerbaijan|Bangladesh|Barbados|Belarus|Belgium|Bosnia and Herzegovina|Brazil|British Virgin Islands|Brunei|Cayman Islands|China|Congo|Croatia|Cyprus|Czech Republic|Denmark|Egypt|Ethiopia|Finland|France|Germany|Greece|Hong Kong|Hungary|Indonesia|Iran|Iraq|Ireland|Italy|Japan|Jersey|Jordan|Kazakhstan|Kenya|Latvia|Lebanon|Libya|Luxembourg|Malaysia|Malta|Marshall Islands|Mauritius|Mexico|Morocco|Mozambique|Myanmar|Nepal|Netherlands|New Zealand|Nigeria|Norway|Pakistan|Palestine|Panama|Paraguay|Peru|Philippines|Poland|Portugal|Romania|Russia|Seychelles|Singapore|Slovakia|South Africa|South Korea|Spain|Sri Lanka|Sudan|Suriname|Sweden|Switzerland|Syria|Taiwan|Thailand|Tunisia|Turkey|Ukraine|Vietnam|Zimbabwe|Other country".split("|");
const options = (items:string[])=>items.map(text=><option key={text}>{text}</option>);

type Draft = {document:string;country:string;phone:string};
const blank = { document:"", country:"", phone:"" };

function Fields({draft,setDraft}:{draft:Draft;setDraft:(d:Draft)=>void}) {
  return <>
    <label className="field"><span>Document Type</span>
      <span className="control"><FileText/><select required value={draft.document} onChange={e=>setDraft({...draft,document:e.target.value})}>
        <option value="" disabled>Select document</option>{options(documents)}
      </select><ChevronDown/></span>
    </label>
    <label className="field"><span>Destination Country</span>
      <span className="control"><Globe2/><select required value={draft.country} onChange={e=>setDraft({...draft,country:e.target.value})}>
        <option value="" disabled>Select country</option>
        <optgroup label="Popular destinations">{options(popular)}</optgroup>
        <optgroup label="Other destinations">{options(other)}</optgroup>
      </select><ChevronDown/></span>
    </label>
    <label className="field"><span>Contact Number</span>
      <span className="control"><Phone/><input placeholder="Enter phone number" type="tel" autoComplete="tel" required maxLength={24}
        value={draft.phone} onChange={e=>{e.target.setCustomValidity("");setDraft({...draft,phone:e.target.value})}} /></span>
    </label>
  </>
}

export function Quote({inline=false, service, label="Get a Quote", className=""}:{inline?:boolean;service?:string;label?:string;className?:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft,setDraft] = useState(blank);
  const [review,setReview] = useState(false);
  const [note,setNote] = useState("");
  const message = ["Hello DCS, please send me a quote and an estimated turnaround"+(service?" for "+service:"")+".",
    "Document: "+draft.document, "Destination: "+draft.country, "Contact number: "+draft.phone.trim(), note.trim()].filter(Boolean).join("\n");
  function open(confirmed:boolean) {
    setReview(confirmed);
    dialog.current?.showModal();
    requestAnimationFrame(()=>dialog.current?.querySelector<HTMLElement>(confirmed?"h2":"select")?.focus());
  }
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input=e.currentTarget.querySelector<HTMLInputElement>('input[type="tel"]')!;
    const digits=draft.phone.replace(/\D/g,"");
    if (!/^\+?[\d ().-]+$/.test(draft.phone.trim()) || digits.length<7 || digits.length>15) {
      input.setCustomValidity("Enter a phone number with 7 to 15 digits, including the country code.");
      input.reportValidity();
      return;
    }
    open(true);
  }
  return <>
    {inline ? <form className="quote-bar" id="quick-quote" onSubmit={submit} aria-label="Quick quote">
      <div className="quote-name"><span><Zap size={25} fill="currentColor"/></span><h2>Quick Quote</h2></div>
      <Fields draft={draft} setDraft={setDraft}/>
      <button className="btn navy" type="submit">Get Free Quote <ArrowRight/></button>
    </form> : <button className={"btn red "+className} onClick={()=>open(false)}>{label}<ArrowUpRight/></button>}
    <dialog ref={dialog} className="modal" aria-label="Free quote" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <div className="modal-body">
        <button className="icon-btn close" aria-label="Close quote" onClick={()=>dialog.current?.close()}><X/></button>
        <p className="eyebrow">DCS Global Services</p>
        <h2 tabIndex={-1}>{review?"Review your request":"Get a free quote"}</h2>
        {service && <p className="context">{service}</p>}
        {review ? <>
          <dl className="review">{[["Document",draft.document],["Destination",draft.country],["Phone",draft.phone]].map(([key,val])=><div key={key}><dt>{key}</dt><dd>{val}</dd></div>)}</dl>
          <label className="field">Additional details (optional)<textarea value={note} maxLength={400} onChange={e=>setNote(e.target.value)} placeholder="Where was the document issued? When do you need it?"/></label>
          <p className="hint">Choose a channel, then send the prepared message in your app. Leave out passport numbers and other sensitive details.</p>
          <div className="actions">
            <a className="btn green" target="_blank" rel="noopener noreferrer" href={wa(contacts.quotePhone,message)}><WhatsApp/> WhatsApp</a>
            <a className="btn outline" href={"mailto:"+contacts.quoteEmail+"?subject=Document%20service%20quote&body="+encodeURIComponent(message)}><Mail/> Email DCS</a>
          </div>
          <button className="edit" onClick={()=>{if(inline){dialog.current?.close();document.querySelector<HTMLSelectElement>("#quick-quote select")?.focus()}else open(false)}}>Edit details</button>
        </> : !inline && <form onSubmit={submit} className="vertical-form">
          <Fields draft={draft} setDraft={setDraft}/>
          <button className="btn navy" type="submit">Review request <ArrowRight/></button>
        </form>}
      </div>
    </dialog>
  </>
}
