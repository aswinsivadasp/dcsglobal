export const routes = {
  services: "/services",
  certificates: "/attestation-of-certificate",
  hrd: "/hrd-attestations",
  mea: "/mea-attestation",
  apostille: "/apostille-attestation",
  embassy: "/embassy-attestation",
  more: "/attestation",
  countries: "/countries-attestation",
  wes: "/wes-verification",
  icas: "/icas-verification",
  iqas: "/iqas-verification",
  pcc: "/police-clearance-certificate-pcc",
  visa: "/visa-stamping",
  delamination: "/delamination",
  business: "/services-details/company-formation-services-in-uae",
  pro: "/services-details/pro-services",
  about: "/about-us",
  contact: "/contact-us",
  news: "/news",
} as const;

export const menu = [
  { label: "Attestation & Apostille", items: [
    ["Certificate Attestation", routes.certificates],
    ["Apostille Services", routes.apostille],
    ["Embassy Attestation", routes.embassy],
    ["HRD Attestation", routes.hrd],
    ["MEA Attestation", routes.mea],
  ]},
  { label: "Credential Verification", items: [
    ["WES Verification", routes.wes],
    ["ICAS Verification", routes.icas],
    ["IQAS Verification", routes.iqas],
  ]},
  { label: "Visa & Clearance", items: [
    ["Visa Stamping", routes.visa],
    ["Police Clearance (PCC)", routes.pcc],
    ["Delamination", routes.delamination],
  ]},
  { label: "UAE Business Services", items: [
    ["Company Formation", routes.business],
    ["PRO Services", routes.pro],
    ["Other Document Services", routes.more],
  ]},
];

export const countryMenu = [
  ["United Arab Emirates", "uae"], ["Saudi Arabia", "saudi"], ["Qatar","qatar"],
  ["Kuwait","kuwait"], ["Bahrain","bahrain"], ["Oman","oman"],
].map(([name,slug]) => [name,"/embassy-attestation-details/"+slug+"-embassy-attestation"]);

export type Entry = {path:string;title:string};
export type Block = {type:"h2"|"h3"|"p"|"li"|"quote";text:string};
export type PageData = Entry & {description:string;group:string;blocks:Block[];links:Entry[]};
