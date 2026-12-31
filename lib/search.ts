import type { Entry } from "./catalog";

export type SearchEntry = Entry & { group?: string; keywords?: string };

const names: Record<string, string> = {
  UAE: "United Arab Emirates",
  USA: "United States of America",
  UK: "United Kingdom",
  Saudi: "Saudi Arabia",
  WES: "World Education Services",
  ICAS: "International Credential Assessment Service",
  IQAS: "International Qualifications Assessment Service",
  MEA: "Ministry of External Affairs",
};

export function titleKeywords(title: string) {
  if (title === "Educational Certificate Attestation") {
    return "school degree diploma university";
  }
  return title.split(/\s+/).map(word => names[word]).filter(Boolean).join(" ");
}

const normalize = (text: string) => text.toLowerCase().replaceAll(".", "").replace(/[-/()]+/g, " ").trim();

export function matchesQuery(query: string) {
  const words = normalize(query).split(/\s+/);
  return ({ title, path, group, keywords }: SearchEntry) => {
    const text = normalize([title, path, group, keywords ?? titleKeywords(title)].join(" "));
    return words.every(word => text.includes(word));
  };
}
