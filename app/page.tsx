import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Phone, Quote as Quotation } from "lucide-react";
import { Quote } from "@/components/quote";
import { Services } from "@/components/services";
import { Branches } from "@/components/branches";
import { Blocks, FAQ, Schema, Steps } from "@/components/common";
import { home } from "@/lib/pages";
import { routes } from "@/lib/catalog";
import { tel, contacts } from "@/lib/contacts";
import { pageMetadata } from "@/lib/seo";
import { guidance } from "@/lib/guidance";

export const metadata=pageMetadata(home);

export default function Home(){
  const info=guidance(home);
  const {blocks}=home;
  const why=blocks.findIndex(b=>b.text==="Why Us");
  const end=blocks.findIndex(b=>b.text==="Client testimonials");
  return <>
    <Schema page={home} info={info}/>
    <section className="hero">
      <div className="hero-media"><Image src="/images/dubai.webp" preload alt="" width={2022} height={778} quality={90} sizes="(max-width: 720px) 160vw, 100vw"/></div>
      <div className="wrap hero-inner">
        <p className="eyebrow">DCS Global Services</p>
        <h1>Document Attestation<br/><span>Made Simple.</span></h1>
        <p className="lede">Trusted certificate attestation, apostille and visa services for professionals, students and businesses worldwide.</p>
        <div className="actions">
          <a className="btn red" href="#services">Explore Services <ArrowRight/></a>
          <a className="btn outline" href={tel(contacts.quotePhone)}><Phone/>Talk to an Expert</a>
        </div>
      </div>
    </section>
    <div className="wrap quote-area"><Quote inline/></div>
    <Services/>
    <Steps/>
    <section className="wrap section story" data-reveal>
      <Image width={750} height={590} sizes="(max-width: 800px) 95vw, 44vw" alt="A document consultation in Dubai" src="/images/advice.webp"/>
      <div>
        <p className="eyebrow">Who we are</p><h2>DCS Attestation Services</h2>
        <Blocks items={blocks.slice(1,3)}/>
        <details className="story-more"><summary>More about our work</summary><Blocks items={blocks.slice(3,why)}/></details>
        <details className="story-more"><summary>Why choose DCS?</summary><Blocks items={blocks.slice(why+1,end)}/></details>
        <Link className="text-link" href={routes.about}>About us <ArrowRight/></Link>
      </div>
    </section>
    <div className="numbers"><div className="wrap">
      <div><b>10+</b>Years of experience</div><div><b>50</b>Countries served</div><div><b>4,211</b>Attestations</div><div><b>1,214</b>Happy clients</div>
    </div></div>
    <Branches/>
    <section className="wrap section reviews" data-reveal>
      <p className="eyebrow">Testimonials</p><h2>What Our Clients Say</h2>
      <div>{blocks.filter(b=>b.type==="quote").map(({text})=>{
        const [quote,person]=text.split(" — ");
        return <figure key={text}><Quotation/><blockquote>{quote}</blockquote>
          {person&&<figcaption><Check/>{person}</figcaption>}
        </figure>
      })}</div>
    </section>
    <div className="soft section"><div className="wrap help-grid">
      <div><p className="eyebrow">Need more help?</p><h2>Talk to DCS</h2>
      <p>Get a document checklist and an estimate for your destination.</p><Quote label="Get a Free Quote"/></div>
      <FAQ info={info}/>
    </div></div>
  </>
}
