import raw from "@/data/pages.json";
import { routes, type PageData, type Entry } from "./catalog";

export const pages = raw as PageData[];
const byPath = new Map(pages.map(page => [page.path, page]));
export const getPage = (path:string) => byPath.get(path);
export const home = byPath.get("/")!;
export const news = pages.filter(p=>p.group==="News" && p.path!==routes.news);
export const isService = (page:PageData) => !["News","Company"].includes(page.group);

export function breadcrumbs(page:PageData) {
  const trail:Entry[] = [{path:"/",title:"Home"}];
  if (page.path === "/") return trail;
  if (isService(page) && page.path !== routes.services)
    trail.push({path:routes.services,title:"Services"});
  if (page.path.split("/").length>2) {
    const parent = pages.find(p=>p.group===page.group && p.path.split("/").length===2);
    if(parent) trail.push({path:parent.path,title:parent.title});
  }
  trail.push({path:page.path,title:page.title});
  return trail;
}

export function photo(page:PageData) {
  if (["WES","ICAS","IQAS","HRD"].includes(page.group)) return "study";
  if (page.path===routes.about || page.path===routes.contact || page.group==="UAE Business") return "advice";
  if (page.group==="MEA" || page.path.includes("launching-new-office")) return "india";
  if (["Certificates","Apostille","Delamination","Attestation","PCC"].includes(page.group)) return "certificate";
  return "dubai";
}
