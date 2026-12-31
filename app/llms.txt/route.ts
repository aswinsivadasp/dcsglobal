import { branches, contacts, socials, wa } from "@/lib/contacts";
import { pages, isService } from "@/lib/pages";
import { base } from "@/lib/seo";
import { guidance } from "@/lib/guidance";

export const dynamic="force-static";
export function GET(){
  const list=pages.filter(p=>isService(p)&&p.path!=="/services");
  const lines=[
    "# DCS Global Services",
    "",
    "> DCS Attestation Services assists with certificate authentication, apostilles, verification, visa paperwork, police clearance and UAE business services. DCS is a private service provider. Final decisions rest with the relevant authorities.",
    "",
    "## Start here",
    "",
    ...pages.filter(p=>!isService(p)||p.path==="/services").map(p=>"- ["+p.title+"]("+base+p.path+")"),
    "",
    "## Services",
    "",
    ...list.filter(p=>p.path.split("/").length===2 || p.group==="UAE Business").map(p=>"- ["+p.title+"]("+base+p.path+") — "+guidance(p).summary),
    "",
    "## Enquiries",
    "",
    "- India calls "+contacts.india+" or "+contacts.indiaAlt,
    "- UAE calls "+contacts.uae,
    "- [WhatsApp]("+wa(contacts.whatsapp)+") or [India WhatsApp]("+wa(contacts.whatsappAlt)+")",
    "- General email "+contacts.email,
    "- Quotes "+contacts.quotePhone+" or "+contacts.quoteEmail,
    ...Object.entries(socials).map(([title,url])=>"- ["+title+"]("+url+")"),
    "",
    "## Branch offices",
    "",
    ...branches.map(b=>"- ["+b.name+"]("+base+"/contact-us#"+b.id+") — "+[
      b.address,b.phone,...(b.whatsapp||[]).map(n=>"WhatsApp "+n),...b.emails
    ].filter(Boolean).join(" · ")),
    "",
    "## Additional services",
    "",
    ...list.find(p=>p.path==="/attestation")!.blocks.filter(b=>b.type==="li").map(b=>"- "+b.text),
    "",
    "## Optional",
    "",
    ...list.filter(p=>p.path.split("/").length>2&&p.group!=="UAE Business").map(p=>"- ["+p.title+"]("+base+p.path+")"),
    "",
  ];
  return new Response(lines.join("\n"),{headers:{"Content-Type":"text/plain; charset=utf-8"}});
}
