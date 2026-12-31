import type { MetadataRoute } from "next";
import { pages } from "@/lib/pages";
import { base } from "@/lib/seo";
export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({path})=>({url:base+path}));
}
