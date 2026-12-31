import type { Metadata } from "next";
import { branches, contacts, socials, tel } from "./contacts";
import { breadcrumbs, isService, photo } from "./pages";
import type { PageData } from "./catalog";
import type { Guidance } from "./guidance";

export const base = "https://attestationonline.com";
const orgId = base + "/#organization";
const orgName = "DCS Global Services";

export function pageMetadata(page: PageData): Metadata {
  const title = page.path === "/" ? "Certificate Attestation, Apostille & Visa Services | DCS Global" :
    page.title + (page.title.length > 43 ? " | DCS" : " | " + orgName);
  const description = page.description;
  const url = base + page.path;
  const images = [{url: base+"/images/social.jpg", width:1200, height:630, alt:"Document attestation with DCS Global Services"}];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: page.path.startsWith("/news-details/") ? "article" : "website", title, description, url, images, locale: "en_IN", siteName: orgName },
    twitter: { card:"summary_large_image", title, description, images }
  };
}
const organization = {
  "@type":"Organization", "@id":orgId, name:orgName, alternateName:"DCS Attestation Services",
  url:base+"/", logo:base+"/images/dcs.png", sameAs:Object.values(socials),
  email:contacts.email, telephone:contacts.india,
  contactPoint:[contacts.india, contacts.uae, contacts.indiaAlt, contacts.quotePhone].map((number,i)=>({
    "@type":"ContactPoint",contactType:i===3?"sales":"customer service",telephone:tel(number).slice(4),
    email:i===3?contacts.quoteEmail:contacts.email,areaServed:i===1?"AE":"IN"
  })),
};
const offices = branches.map(branch=>({
  "@type":"LocalBusiness",
  "@id":base+"/contact-us#"+branch.id,
  name:orgName+" – "+branch.name,
  url:base+"/contact-us#"+branch.id,
  parentOrganization:{"@id":orgId},telephone:branch.phone, email:branch.emails,
  image:base+"/images/dcs.png",
  address:{"@type":"PostalAddress", addressCountry:branch.countryCode, addressLocality:branch.city,
    addressRegion:branch.region, postalCode:branch.postalCode, streetAddress:branch.street},
}));

export function graph(page:PageData, info?:Guidance){
  const url=base+page.path;
  const trail=breadcrumbs(page);
  const nodes:object[]=[
    organization,
    {"@type":"WebSite","@id":base+"/#website",url:base+"/",name:orgName,publisher:{"@id":orgId}},
    {"@type":"WebPage","@id":url+"#page",url,name:page.title,description:page.description,
      isPartOf:{"@id":base+"/#website"},inLanguage:"en",
      breadcrumb:{"@id":url+"#breadcrumbs"}},
    {"@type":"BreadcrumbList","@id":url+"#breadcrumbs",itemListElement:trail.map(({title,path},i)=>({
      "@type":"ListItem",position:i+1,name:title,item:base+path
    }))},
  ];
  if (page.path === "/" || page.path==="/contact-us") nodes.push(...offices);
  if (isService(page) && page.path!=="/services") nodes.push({
    "@type":"Service","@id":url+"#service",name:page.title,serviceType:page.title,
    provider:{"@id":orgId},description:info?.summary??page.description,url,
    image:base+"/images/"+photo(page)+".webp",mainEntityOfPage:{"@id":url+"#page"},
  });
  if (info?.faqs.length) nodes.push({
    "@type":"FAQPage","@id":url+"#faq",url:url+"#faq",
    mainEntity:info.faqs.map(({question,answer})=>({"@type":"Question",name:question,acceptedAnswer:{"@type":"Answer",text:answer}}))
  });
  return JSON.stringify({"@context":"https://schema.org","@graph":nodes}).replace(/</g,"\\u003c");
}
