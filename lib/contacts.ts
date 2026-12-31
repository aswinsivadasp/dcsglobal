// Directly published contacts, reconciled in docs/contacts.md.
const generalEmail = "info@attestationonline.com";
const quoteEmail = "dcsattestation@gmail.com";
const worldEmail = "world@attestationonline.com";
const worldMailbox = "worldattestations@gmail.com";
const wellingtonEmail = "dcsglobale@gmail.com";
const india = "+91 9645 455 504";
const regionalWhatsApp = "+971 56 889 4005";

export const contacts = {
  india,
  indiaAlt: "+91 9645 455 580",
  uae: "+971 50 343 7297",
  whatsapp: "+91 9645 455 581",
  whatsappAlt: india,
  quotePhone: "+91 9645 455 503",
  email: generalEmail,
  quoteEmail,
  emails: [generalEmail, quoteEmail, worldEmail, worldMailbox, wellingtonEmail],
  hours: "9 am to 7 pm. Closed on Fridays in the UAE and Sundays in India. Please confirm holiday hours before visiting.",
};

export const socials = {
  facebook: "https://m.facebook.com/dcs.attestation",
  instagram: "https://www.instagram.com/dcsglobalattestation",
  twitter: "https://twitter.com/global_dcs",
};

export function tel(number: string): string {
  return `tel:+${number.replace(/\D/g, "")}`;
}

export function wa(number: string, message?: string): string {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${number.replace(/\D/g, "")}${query}`;
}

export type Branch = {
  id: string;
  name: string;
  city: string;
  country: string;
  countryCode: "IN" | "AE" | "OM" | "BH" | "NZ";
  street?: string;
  region?: string;
  postalCode?: string;
  address: string;
  phone?: string;
  whatsapp?: string[];
  emails: string[];
};

const sharedEmails = [generalEmail, worldEmail, worldMailbox];

// Keep the display address and the structured address in sync.
function office(data: Omit<Branch, "address">): Branch {
  const { street, city, region, postalCode, country } = data;
  const locality = [city, region].filter(Boolean).join(", ");
  const place = [locality, postalCode].filter(Boolean).join(" ");
  return { ...data, address: [street, place, country].filter(Boolean).join(", ") };
}

export const branches: Branch[] = [
  office({
    id: "dubai",
    name: "Dubai",
    city: "Dubai",
    country: "UAE",
    countryCode: "AE",
    street: "319, 3rd Floor, Al Hilal Bank Building, Al Nahda Street",
    phone: contacts.uae,
    emails: [generalEmail, quoteEmail],
  }),
  office({
    id: "trivandrum",
    name: "Trivandrum",
    city: "Trivandrum",
    region: "Kerala",
    country: "India",
    countryCode: "IN",
    street: "Al Saaj Building, opposite UAE Consulate, Manacaud",
    postalCode: "695009",
    phone: contacts.india,
    whatsapp: [contacts.quotePhone, "+91 9947 686 806"],
    emails: sharedEmails,
  }),
  office({
    id: "delhi",
    name: "Delhi",
    city: "New Delhi",
    region: "Delhi",
    country: "India",
    countryCode: "IN",
    street: "Stall No. 29, Sanker Market, opposite Mayur Bhawan, Connaught Place",
    postalCode: "110001",
    phone: "+91 9544 437 722",
    emails: sharedEmails,
  }),
  office({
    id: "kottayam",
    name: "Kottayam",
    city: "Kottayam",
    region: "Kerala",
    country: "India",
    countryCode: "IN",
    street: "Room 150 C 27, 2nd Floor, Kanadathil Shopping Complex, opposite Collectorate, K K Road",
    postalCode: "686002",
    phone: contacts.whatsapp,
    whatsapp: [contacts.indiaAlt],
    emails: sharedEmails,
  }),
  office({
    id: "chennai",
    name: "Chennai",
    city: "Chennai",
    region: "Tamil Nadu",
    country: "India",
    countryCode: "IN",
    street: "Building 10/C, 2nd Floor, Palayakaran Street, Ayanavaram",
    postalCode: "600023",
    phone: contacts.whatsapp,
    whatsapp: [regionalWhatsApp],
    emails: sharedEmails,
  }),
  office({
    id: "muscat",
    name: "Muscat",
    city: "Muscat",
    country: "Oman",
    countryCode: "OM",
    whatsapp: [regionalWhatsApp, contacts.whatsapp],
    emails: sharedEmails,
  }),
  office({
    id: "bahrain",
    name: "Bahrain",
    city: "Manama",
    country: "Bahrain",
    countryCode: "BH",
    street: "Office 34, 3rd Floor, Dream Building 1, Road 2701, Block 327",
    whatsapp: [regionalWhatsApp, contacts.whatsapp],
    emails: sharedEmails,
  }),
  office({
    id: "thrissur",
    name: "Thrissur",
    city: "Thrissur",
    region: "Kerala",
    country: "India",
    countryCode: "IN",
    street: "1st Floor, Pulikkottil Tower, Kokkalai–Masjid Road, Ambady Line, near KSRTC",
    postalCode: "680021",
    phone: contacts.indiaAlt,
    emails: sharedEmails,
  }),
  office({
    id: "kollam",
    name: "Kollam",
    city: "Kollam",
    region: "Kerala",
    country: "India",
    countryCode: "IN",
    street: "1st Floor, Sain Plaza Building, Shanker’s Junction, near Upasana Hospital, QS Road",
    postalCode: "691001",
    phone: contacts.indiaAlt,
    emails: sharedEmails,
  }),
  office({
    id: "wellington",
    name: "Wellington",
    city: "Wellington",
    country: "New Zealand",
    countryCode: "NZ",
    street: "429 S, Adelaide Road",
    emails: [wellingtonEmail],
  }),
];
