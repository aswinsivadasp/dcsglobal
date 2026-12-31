import { routes } from "@/lib/catalog";
import { branches } from "@/lib/contacts";
import { pages } from "@/lib/pages";
import { titleKeywords } from "@/lib/search";

export const dynamic = "force-static";

export function GET() {
  return Response.json(pages.map(({ path, title, group, blocks }) => {
    const keywords = [titleKeywords(title)];
    if (path === routes.more) keywords.push(...blocks.map(block => block.text));
    if (path === routes.contact) {
      keywords.push("branches offices phone email WhatsApp", ...branches.map(branch => branch.address));
    }
    return { path, title, group, keywords: keywords.join(" ").trim() || undefined };
  }));
}
