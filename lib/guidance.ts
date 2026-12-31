type GuidePage = { title: string; path: string; group: string };
type Source = { title: string; url: string };
type Comparison = { title: string; columns: string[]; rows: string[][] };
type FAQ = { question: string; answer: string };

export type Guidance = {
  summary: string;
  turnaround: string;
  faqs: FAQ[];
  comparison?: Comparison;
  sources: Source[];
};

const faq = (question: string, answer: string): FAQ => ({ question, answer });
const source = (title: string, url: string): Source => ({ title, url });
const hcch = "https://www.hcch.net/en/instruments/conventions";
const ircc = "https://www.canada.ca/en/immigration-refugees-citizenship/services";
const police = ircc + "/application/medical-police/police-certificates/how";
const refs = {
  treaty: source("Hague Apostille Convention", hcch + "/full-text/?cid=41"),
  countries: source("HCCH country status table", hcch + "/status-table/?cid=41"),
  authorities: source("HCCH issuing authorities", hcch + "/authorities1/?cid=41"),
  india: source("India’s e-Sanad portal", "https://esanad.nic.in/index.jsp"),
  mea: source("Indian MEA Citizen’s Charter (PDF)", "https://www.mea.gov.in/Images/attach/Citizen_Charter_2025.pdf#page=4"),
  missions: source("Diplomatic missions in India", "https://idprotocolmea.gov.in/meaprotocol/search_directory"),
  uae: source("UAE Ministry of Foreign Affairs", "https://www.mofa.gov.ae/en/FAQs"),
  business: source("Invest in Dubai", "https://www.investindubai.gov.ae/business-setup"),
  eca: source("Canada’s designated assessors", ircc + "/immigrate-canada/express-entry/documents/education-assessment.html"),
  WES: source("WES required documents", "https://apps.wes.org/required-documents/"),
  ICAS: source("ICAS required documents for immigration", "https://www.icascanada.ca/new/immigration-to-canada.aspx/documents.aspx"),
  IQAS: source("Alberta’s IQAS immigration guide", "https://www.alberta.ca/iqas-immigration-apply"),
};

const legalisation: Comparison = {
  title: "Apostille vs. embassy attestation",
  columns: ["Key question", "Apostille", "Embassy attestation"],
  rows: [
    ["When is it used?", "For eligible public documents when the Hague Apostille Convention applies between both countries.", "When the recipient requires consular legalisation and the Convention does not apply."],
    ["Who handles it?", "A designated authority where the document originated.", "The destination’s embassy or consulate, usually after checks in the issuing country."],
    ["What should I check?", "Treaty dates, document eligibility and any translation requirements.", "The mission’s checklist, appointment rules and any final ministry stamp at the destination."],
  ],
};

const assessments: Comparison = {
  title: "WES vs. ICAS vs. IQAS",
  columns: ["Provider", "Organisation", "First step for Canadian immigration"],
  rows: [
    ["WES", "World Education Services", "Look up the country of study and qualification in the WES document tool."],
    ["ICAS", "International Credential Assessment Service of Canada", "Check the immigration package and the records your institution must send directly."],
    ["IQAS", "International Qualifications Assessment Service", "Choose the immigration ECA option and review Alberta’s country checklist."],
  ],
};

const route = faq(
  "Do I need an apostille or embassy attestation?",
  "An apostille replaces consular legalisation when the Convention covers your document and applies between the two countries. Otherwise, ask the recipient which stamps or exemptions apply.",
);
const quote = faq(
  "How do I get a quote?",
  "Tell DCS what you need, where your document was issued and where you’ll use it. Include your deadline and any instructions from the recipient. Keep passport numbers and scans out of your initial enquiry.",
);
const original = faq(
  "Do I need to send my original?",
  "Check the recipient’s instructions before sending anything. Some authorities require the original, while others accept a certified copy or can verify a digital record.",
);
const meaning = faq(
  "What does an apostille certify?",
  "It authenticates the signature, the role of the person who signed and, where relevant, the seal or stamp. The facts recorded in the document remain the issuer’s responsibility.",
);
const general: Guidance = {
  summary: "DCS Global Services helps individuals and businesses prepare documents for work, study, travel and company formation abroad.",
  turnaround: "Ask for an estimate based on the issuing authority, destination and delivery method.",
  faqs: [
    faq("What is document attestation?", "Attestation is an official check on a document’s signature or seal. Employers, universities and public authorities may ask for it before accepting a document issued abroad."),
    route,
    faq("How long will attestation take?", "The main variables are verification by the issuer, processing by ministries or embassies and return delivery. Share your deadline so DCS can estimate each stage before you submit."),
    quote,
  ],
  sources: [refs.treaty, refs.countries],
};

// The location comes from a known catalogue title or slug, never from free-form input.
function place(label: string): string {
  const aliases: Record<string, string> = {
    Saudi: "Saudi Arabia", Australian: "Australia", Russian: "Russia",
    "Bosnia and Herzegovina (BiH)": "Bosnia and Herzegovina",
    "Jersey Islands": "Jersey", "The Netherlands": "the Netherlands",
    "Sultanate Of Oman": "Oman", "Sultanate of Oman": "Oman",
  };
  if (aliases[label]) return aliases[label];
  if (/^(UAE|UK|USA|Netherlands|Philippines|Czech Republic|Cayman Islands|British Virgin Islands|Marshall Islands)$/.test(label)) {
    return "the " + label;
  }
  return label;
}

// Keys are the places of issue. A directory listing alone does not establish that
// the Convention is in force for a particular destination or document.
const originOffices: Record<string, [hcchAuthorityId: number, guidance: string]> = {
  Armenia: [357, "Check whether the foreign affairs or justice ministry handles your record."],
  Australia: [307, "Check Australian Passport Office services in the capital cities. If you live abroad, confirm the services available at the nearest Australian mission."],
  Austria: [308, "Identify the issuing federal body or province before selecting the responsible authority."],
  Azerbaijan: [664, "Court and notarial records generally go through the justice ministry. Check the separate arrangements for documents from Nakhchivan."],
  Bahrain: [954, "Check with Bahrain’s Ministry of Foreign Affairs."],
  Barbados: [359, "The HCCH lists several authorised officials. Check its Barbados entry for the Supreme Court registry contact."],
  Belarus: [309, "Start with the issuing body. The directory distinguishes court documents from other records."],
  Belgium: [310, "Check the legalisation service of Belgium’s federal foreign affairs department."],
  "Bosnia and Herzegovina": [311, "Check the first-instance court responsible for the locality, including the separate listing for Brčko District."],
  Canada: [1199, "Identify the issuing province and whether the document is federal. Check the provincial authorities and Global Affairs Canada in the directory."],
  China: [1193, "For mainland records, check China’s foreign ministry and the authorised local foreign affairs offices. Hong Kong and Macao have separate listings."],
  Croatia: [315, "Identify the municipal court covering the place of issue or verification."],
  Cyprus: [316, "Check with the Ministry of Justice and Public Order."],
  "the Czech Republic": [317, "The Notarial Chamber handles notarial records, while the justice ministry handles judicial records. Check the foreign ministry for other documents."],
  Denmark: [708, "Check the Legalisation Office at Denmark’s Ministry of Foreign Affairs."],
  Finland: [319, "Consult the Digital and Population Data Services Agency for local service points."],
  France: [321, "Check the signatory’s location. The directory lists regional notarial bodies for metropolitan France and separate offices for certain overseas territories."],
  Germany: [322, "Identify whether a federal office or a Land issued the document. Courts and notarial records have separate entries in the directory."],
  Greece: [323, "The relevant office depends on whether the record came from a regional administration, a registry or a court."],
  "Hong Kong": [633, "Consult the High Court registry’s Apostille Service Office for Hong Kong records."],
  Hungary: [324, "Check whether you have a court record, a notarial document or a record from another public authority. The responsible offices differ."],
  Indonesia: [1167, "Consult Indonesia’s Ministry of Law for its apostille service."],
  Ireland: [325, "Check the Authentications and Apostille Unit at the Department of Foreign Affairs."],
  Italy: [327, "Check the court district for judicial, civil status or notarial records. Other administrative documents follow a separate route."],
  Kazakhstan: [368, "For qualifications, check the level of study. Different ministries cover university awards and school records."],
  Latvia: [329, "Check the Council of Sworn Notaries of Latvia."],
  Luxembourg: [331, "Check the legalisation office at Luxembourg’s foreign ministry."],
  "the Marshall Islands": [373, "The directory lists separate contacts for court, corporate and maritime records. Identify the issuing body first."],
  Mauritius: [374, "Consult the Apostille Section in the Prime Minister’s Office."],
  Mexico: [333, "Identify whether the document was issued at federal or state level. Each state has its own designated authority."],
  Morocco: [1044, "For judicial records, identify which court issued the document before checking the directory."],
  "the Netherlands": [335, "For records issued in the European Netherlands, check the district courts. The directory lists offices for the Caribbean territories separately."],
  "New Zealand": [336, "Check the New Zealand government’s Authentication Unit requirements for the record you plan to submit."],
  Norway: [337, "The directory lists county governors and the Norwegian foreign ministry. Check which handles your record."],
  Oman: [904, "Check the consular department of Oman’s foreign ministry in Muscat."],
  Pakistan: [1179, "Consult the foreign ministry in Islamabad or check the listed regional liaison offices."],
  "the Philippines": [1112, "Check the Authentication Division of the Department of Foreign Affairs."],
  Poland: [650, "For academic records, identify the type of school or institution and match it to the issuing office in the directory."],
  Portugal: [339, "Check the responsible office by region, including the separate contacts for Madeira and the Azores."],
  Romania: [340, "Check whether your document is judicial, administrative or notarial. The directory lists separate authorities for each."],
  Russia: [341, "Match the record’s issuing agency and document category to the responsible authority in the directory."],
  "Saudi Arabia": [1173, "Consult the Saudi Ministry of Foreign Affairs about the record you plan to submit."],
  Seychelles: [382, "Consult the designated foreign affairs, legal and registry officials in the directory for your record type."],
  Singapore: [1156, "Check the Singapore Academy of Law’s submission instructions."],
  Slovakia: [343, "For notarial or district court records, check the regional court covering the place of issue."],
  "South Africa": [345, "Check which records the Department of International Relations and Cooperation handles and which can go through a court official."],
  "South Korea": [706, "For a court record or notarial act, start with the justice ministry’s entry in the directory."],
  Spain: [346, "Check whether your document is administrative, judicial or notarial before choosing the responsible office."],
  Sweden: [348, "Contact a Swedish notary public. The local county administrative board appoints notaries."],
  Switzerland: [349, "Check whether the Federal Chancellery or the relevant canton is responsible for your record."],
  Thailand: [1244, "Check the effective date in the treaty status table, then consult the foreign ministry’s Department of Consular Affairs."],
  Tunisia: [1115, "Consult a Tunisian notary about the document you plan to use abroad."],
  Turkey: [350, "Check the provincial or district authority for administrative records and the separate listing for judicial documents."],
  Ukraine: [351, "The responsible ministry depends on the issuing body. For academic records, check the education ministry’s listing."],
  "the UK": [352, "Check the UK Legalisation Office for UK records. Crown dependencies and overseas territories have separate contacts."],
  Jersey: [352, "Use the Jersey listing in the UK directory to contact Jersey Customs and Immigration Service."],
  "the Cayman Islands": [352, "Use the Cayman Islands contact in the UK directory to check local submission arrangements in Grand Cayman."],
  "the British Virgin Islands": [352, "Select the British Virgin Islands entry in the UK directory for the local office."],
  "the USA": [353, "Identify whether a state agency, federal agency or court issued the record. The directory lists the responsible offices separately."],
  Vietnam: [1240, "Check the effective date in the treaty status table, then consult the designated offices in Hanoi or Ho Chi Minh City."],
};

const consularOffices: Record<string, [Source, string]> = {
  Egypt: [
    source("Egypt’s legalisation offices", "https://sis.gov.eg/en/egyptians-abroad-portal/government-services/foreign-ministry-legalization-offices/"),
    "Check Egypt’s foreign ministry legalisation offices. If you also need a translation, confirm the order for authenticating the original and its translation.",
  ],
  Jordan: [
    source("Jordan’s foreign ministry (Arabic)", "https://www.mfa.gov.jo/Content/FAQ"),
    "Check which of the ministry’s authentication offices in Amman or the governorates can handle your record.",
  ],
  Kenya: [
    source("Kenya’s document attestation guide", "https://mfa.go.ke/services/document-attestation-legalisation"),
    "Check the Kenyan foreign ministry’s instructions for civil, academic or commercial records and any further embassy legalisation.",
  ],
  Lebanon: [
    source("Lebanon’s foreign ministry (Arabic)", "https://mfa.gov.lb/SubPage.aspx?PageID=235"),
    "Check the ministry’s list for the type of record. For a birth, marriage or death certificate, review the civil registry checks before submission.",
  ],
  Malaysia: [
    source("Malaysia’s attestation guide", "https://www.kln.gov.my/web/guest/attestation-of-documents"),
    "Check which steps the Consular Division at Wisma Putra requires before submission to a foreign mission.",
  ],
  Nigeria: [
    source("Nigeria’s document authentication service", "https://foreignaffairs.gov.ng/services/document-authentication/"),
    "Consult Nigeria’s foreign ministry document authentication service. Specify whether you have a civil certificate, academic record or business document.",
  ],
  Qatar: [
    source("Qatar’s attestation service", "https://mofa.gov.qa/en/eservices/attestation"),
    "Select the document category in Qatar’s foreign ministry portal and check the online application and delivery options.",
  ],
  Sudan: [
    source("Sudan’s embassy guidance", "https://sudanembassy.org/documents-authentication/"),
    "Ask the nearest Sudanese mission how to arrange foreign ministry authentication. Confirm current submission arrangements before sending an original.",
  ],
  Zimbabwe: [
    source("Zimbabwe’s consular services", "https://www.zimfa.gov.zw/index.php/about-us/consular-services/consular-sservices"),
    "Consult the Ministry of Foreign Affairs and International Trade about authentication of official documents and any checks by the issuing institution.",
  ],
};

function countryGuide(page: GuidePage): Guidance {
  const embassy = page.group === "Embassy";
  const country = page.path.includes("-details/") ? place(page.title.replace(/ (Embassy )?Attestation$/i, "")) : "";
  const destination = country || "your destination";
  const sources = [refs.countries, embassy ? refs.missions : refs.authorities];
  const office = !embassy && originOffices[country];
  const consular = !embassy && consularOffices[country];
  if (office) {
    sources[1] = source(`Authorities in ${country} (HCCH)`, "https://www.hcch.net/en/states/authorities/details3/?aid=" + office[0]);
  } else if (consular) {
    sources[1] = consular[0];
  }
  const uae = country === "the UAE";
  if (uae) sources.unshift(refs.uae);
  if (embassy) {
    return {
      summary: `DCS checks whether you need consular legalisation for ${destination} and helps prepare the paperwork for the relevant mission.`,
      turnaround: "Allow for checks in the issuing country, the mission’s processing time and any final local stamp.",
      faqs: [
        faq(`Do I need an embassy stamp for ${destination}?`, "Check the recipient’s instructions and whether an apostille or exemption applies. The document type and where it was issued can change the answer."),
        faq("Which embassy or consulate should I contact?", "Start with the destination’s mission responsible for the place where the document was issued. Confirm which district it covers and how to submit your paperwork."),
        uae
          ? faq("Can I submit a laminated certificate to UAE MoFA?", "No. UAE MoFA rejects laminated documents. Ask the issuer about a replacement or an accepted digital document before considering removal.")
          : faq("Is the embassy stamp the last step?", "Some recipients also ask for verification by the foreign ministry at the destination. Check this before arranging return delivery."),
        original,
      ],
      sources,
      ...(country ? {} : { comparison: legalisation }),
    };
  }
  return {
    summary: country
      ? `DCS helps authenticate documents issued in ${country} for use abroad. The recipient’s instructions and the type of record determine the steps.`
      : "Choose a country to explore how to authenticate records for international use. The issuing country and the destination both matter.",
    turnaround: "Timing varies by issuing office, legalisation steps and international delivery.",
    faqs: [
      faq(country ? `Where do I start with a document issued in ${country}?` : "Which country should I start with?", "Start with the country that issued the document. Ask the receiving organisation what proof it accepts, then identify the authority that can authenticate the record at its origin."),
      route,
      ...(office ? [faq(`If an apostille applies, where can I enquire in ${country}?`, office[1])] : []),
      ...(consular ? [faq(`Where can I check the authentication process in ${country}?`, consular[1])] : []),
      faq("Will I need a translation?", "Ask which languages the recipient accepts, whether it requires a certified translator and whether the translation itself needs authentication. Confirm the order before booking translation."),
    ],
    sources,
    ...(country ? {} : { comparison: legalisation }),
  };
}

// Questions to ask the recipient, rather than universal filing requirements.
function preparation(path: string): string {
  if (/power-of-atterney/.test(path)) return "Confirm the recipient’s wording, signatory and witnessing requirements before signing. Tell DCS whether the power is for personal or company use.";
  if (/commercial|company|resolution|memorandum|chamber/.test(path)) return "Identify the company, the registration authority and the authorised signatory. Ask whether the recipient needs a registry extract, signed original or certified copy.";
  if (/birth-|marriage-|death-|divorce-/.test(path)) return "Check the names, dates and issuing registry or court against the recipient’s instructions. Ask whether you need a recent extract or a certified copy of the full entry.";
  if (/police-/.test(path)) return "Check that you already have the required police certificate. Confirm the issuing authority, date and the recipient’s validity window before arranging authentication.";
  if (/experience|internship/.test(path)) return "Check the employer’s name, dates, role and signatory. Ask whether the recipient needs supporting employment records or direct confirmation from the employer.";
  if (/medical-/.test(path)) return "Check which clinic, practitioner or health authority the recipient recognises. Confirm the issue date and accepted format without sharing medical details in the quote form.";
  if (/non-educational/.test(path)) return "Specify whether this is a civil, court, employment or other personal record. The type of authority that issued it can change the required checks.";
  if (/10th|12th|hse-|tc-/.test(path)) return "Identify the school and examination board. Ask whether the recipient needs a leaving certificate, pass certificate or marks statement, as these are different records.";
  if (/mark-list|migration|bonafied/.test(path)) return "Ask the recipient to name the exact record it needs. Check whether the school, college or awarding university must issue and send it directly.";
  if (/nursing|mbbs|bds-|md-/.test(path)) return "Identify the awarding university and the professional regulator. Ask whether the recipient also wants a registration record, proof of good standing or direct verification.";
  if (/distance-education/.test(path)) return "Confirm that the recipient accepts your course and mode of study. Ask the awarding institution how it verifies distance education records for overseas use.";
  return "Check the awarding institution, year of completion and name on the certificate. Ask whether the recipient needs the final award, marks sheets or a transcript sent directly by the institution.";
}

function certificates(page: GuidePage): Guidance {
  const isHub = page.path === "/attestation-of-certificate";
  const summary = isHub
    ? "DCS helps authenticate academic, personal and business records for use abroad. Select a document to see what to check before submitting it."
    : `${page.title} starts with the issuing authority and the recipient’s requirements. DCS helps identify the checks and stamps for your destination.`;
  return {
    summary,
    turnaround: "Issuer verification can take longer than the final stamp. Ask for a separate estimate for each stage.",
    faqs: [
      isHub
        ? faq("Which type of certificate do I have?", "A degree is an educational record. Birth and marriage certificates are personal records. Company registrations and board resolutions are commercial records.")
        : faq(`What should I check before arranging ${page.title.replace(/ Attestation$/, " attestation")}?`, preparation(page.path)),
      original,
      route,
    ],
    sources: [refs.india, refs.countries],
    ...(isHub ? { comparison: legalisation } : {}),
  };
}

const providers = {
  WES: {
    name: "World Education Services",
    next: "Use the WES document tool for your qualification. Once you have a reference number, follow your account instructions for requesting records from the institution.",
    timing: "WES starts its evaluation after it receives, verifies and accepts the required documents.",
  },
  ICAS: {
    name: "the International Credential Assessment Service of Canada",
    next: "Check the country list for your ICAS package. For Canadian immigration, separate your own copies from records that the awarding authority must send directly. Keep your originals.",
    timing: "ICAS begins processing once it has all required records, including those sent by the institution.",
  },
  IQAS: {
    name: "the International Qualifications Assessment Service",
    next: "For Canadian immigration, choose the Educational Credential Assessment option in Alberta’s IQAS portal. Check the country list and accepted transcript delivery methods before requesting records.",
    timing: "For immigration, IQAS counts processing time from the “In line for processing” status in the portal.",
  },
};

function credentials(page: GuidePage, provider: keyof typeof providers): Guidance {
  const details = providers[provider];
  const country = page.path.endsWith("indian-university") ? "India" : page.title.split(/ in /i)[1];
  const institution = country ? "a university in " + place(country) : "your university";
  const canadian = country === "Canada";
  return {
    summary: `DCS helps you request academic records from ${institution} for ${provider}. ${provider} reviews the records and issues the assessment.`,
    turnaround: details.timing,
    faqs: [
      faq(`How do I request records from ${institution} for ${provider}?`, details.next),
      faq(`Can DCS issue my ${provider} report?`, `No. DCS helps with documentation and university follow-up. Only ${details.name} can issue its own assessment report.`),
      canadian
        ? faq("Do Canadian qualifications need an ECA for Express Entry?", "No. Canada does not require an Educational Credential Assessment for a Canadian degree, diploma or certificate. For other purposes, check the recipient’s report requirements.")
        : faq("Can I use any assessment for Express Entry?", "For Canadian immigration, request an Educational Credential Assessment (ECA) from a designated provider. Some occupations require a specific professional body. Check Canada’s list before paying."),
      faq("Can I send a scan of my transcript?", "Follow the instructions for your qualification. Where the provider requires records directly from the institution, a personal upload cannot replace them."),
    ],
    comparison: assessments,
    sources: [refs[provider], refs.eca],
  };
}

const pccCountries = [
  ["bahrain", "Bahrain"], ["kuwait", "Kuwait"], ["oman", "Oman"],
  ["qatar", "Qatar"], ["saudi-arabia", "Saudi Arabia"], ["united-arab-emirates", "the UAE"],
] as const;

function policeClearance(page: GuidePage): Guidance {
  const country = pccCountries.find(([code]) => page.path.includes(code === "united-arab-emirates" ? "uae" : code));
  const location = country?.[1] ?? "a country where you lived";
  const sources = country
    ? [source(`Canadian immigration guidance for a PCC from ${location}`, police + "/" + country[0] + ".html")]
    : [source("Canada’s police certificate directory", police + ".html")];
  const uae = country?.[0] === "united-arab-emirates";
  if (uae) sources.unshift(source("UAE government PCC guidance", "https://u.ae/en/Help/FAQs/justice-and-safety"));
  return {
    summary: `DCS helps you prepare a Police Clearance Certificate (PCC) request for ${location}. The issuing authority checks your record and issues the certificate.`,
    turnaround: "Check the authority’s processing time, any fingerprint appointment and delivery against the recipient’s deadline.",
    faqs: [
      faq(`What should I prepare for a PCC from ${location}?`, "Start with the dates and addresses where you lived, the purpose of the request and any letter from the recipient. Check the local instructions for identification, photographs and fingerprints."),
      faq("Can I apply after moving abroad?", "The procedure for former residents can differ. Ask the issuing authority or its consulate which remote options it accepts and whether it requires a representative’s authorisation."),
      faq("Is PCC attestation a separate step?", "Yes. Obtaining a police record and authenticating it for overseas use are separate services. Ask the recipient if it also requires legalisation or translation."),
      faq("When should I request the certificate?", "Check how recently the certificate must have been issued and whether the recipient will send a request letter. For Canadian immigration, follow the country-specific instructions linked here."),
    ],
    sources,
  };
}

function visas(page: GuidePage): Guidance {
  const destination = page.path.includes("-details/")
    ? place(page.title.replace(/^Visa Stamping By | Embassy$| Visa Stamping$/gi, ""))
    : "your destination";
  return {
    summary: `Applying for a visa for ${destination}? DCS helps you check the visa category and plan passport submission and collection.`,
    turnaround: "Allow for appointment availability, review by the mission and passport return before fixing travel dates.",
    faqs: [
      faq(`Do I need a physical visa stamp for ${destination}?`, "Check the official visa instructions for your nationality, purpose of travel and passport type. Some visas are electronic, while others require passport submission."),
      faq("What should I have ready before contacting DCS?", "Have your visa category, planned travel date, current location and any sponsor or approval instructions available. Leave passport scans out of the initial enquiry."),
      faq("Can someone attend the appointment for me?", "Check whether the mission permits a representative. If it asks you to attend an interview or provide biometric information, plan to attend in person."),
      faq("Can DCS guarantee visa approval?", "No. DCS assists with the paperwork. The relevant authorities decide whether to issue a visa and when the passport can be returned."),
    ],
    sources: [refs.missions],
  };
}

function companyServices(page: GuidePage): Guidance {
  if (page.path.endsWith("/pro-services")) {
    return {
      summary: "DCS provides outsourced Public Relations Officer (PRO) support for UAE companies handling government forms, approvals, immigration paperwork and renewals.",
      turnaround: "Share the current expiry date. Timelines depend on the department, appointment requirements and pending approvals.",
      faqs: [
        faq("What does a PRO do for a UAE business?", "A PRO helps prepare and follow up on paperwork with government departments. DCS also supports visa documentation, typing and reminders for renewals."),
        faq("How should I prepare for a renewal?", "Identify the issuing authority, document type, expiry date and any changes to the business since the last filing. Ask DCS what authorisation is needed before sharing company records."),
        faq("Who approves a PRO application?", "The department or licensing authority responsible for the transaction makes the decision. DCS can help you respond to requests for supporting documents."),
      ],
      sources: [refs.business, refs.uae],
    };
  }
  return {
    summary: "DCS helps founders compare mainland, free zone and offshore company structures in the UAE and prepare registration and licensing documents.",
    turnaround: "The emirate, proposed activity, legal structure and any sector approvals determine the registration timeline.",
    faqs: [
      faq("Where should I start with UAE company formation?", "List your business activities, where you plan to operate and who will own the company. These details help narrow down the jurisdiction and licence to discuss with DCS."),
      faq("How do I compare mainland and free zone options?", "Check whether each option supports your activity and intended customers. Compare the licensing authority, office requirements and renewal costs for each location."),
      faq("What should my setup quote cover?", "Ask for separate figures for registration, licensing, premises, visas, document attestation and professional fees. Identify which costs recur on renewal."),
    ],
    sources: [refs.business, source("Dubai mainland registration", "https://www.investindubai.gov.ae/en/business-setup/mainland-companies")],
  };
}

export function guidance(page: GuidePage): Guidance {
  switch (page.group) {
    case "Certificates": return certificates(page);
    case "Countries":
    case "Embassy": return countryGuide(page);
    case "WES":
    case "ICAS":
    case "IQAS": return credentials(page, page.group);
    case "PCC": return policeClearance(page);
    case "Visa": return visas(page);
    case "UAE Business": return companyServices(page);
    case "HRD": {
      const state = page.path.includes("-details/") ? page.title.replace(/ HRD Attestation$/i, "") : "";
      return {
        summary: state
          ? `DCS helps you arrange state-level verification of educational records from ${state} before submitting them for use abroad.`
          : "HRD attestation is a state-level check on educational documents in India. Start with the state where your institution issued the qualification.",
        turnaround: "The state’s process and the time your school or university takes to confirm the award affect turnaround.",
        faqs: [
          faq(state ? `Where do I start with a qualification from ${state}?` : "How do I find the right authority?", "Identify the awarding university or board, year of issue and certificate type. Ask which state authority handles that institution and whether it requires verification from the issuer first."),
          faq("Can I use a marks sheet instead of the final award?", "Confirm which academic record the recipient requests and which records the state authority authenticates. A transcript and a degree certificate serve different purposes."),
          faq("What happens after state verification?", "The next step depends on where you plan to use the document. Check whether the Ministry of External Affairs needs to issue an apostille or complete standard attestation."),
        ],
        sources: [refs.india, refs.mea],
      };
    }
    case "MEA":
    case "Apostille": {
      const apostille = page.group === "Apostille";
      return {
        summary: apostille
          ? "An apostille authenticates a public document for use abroad. It replaces embassy legalisation where the Hague Apostille Convention applies."
          : "India’s Ministry of External Affairs (MEA) handles apostilles and standard attestation for Indian documents intended for use abroad.",
        turnaround: "India’s 2025 MEA charter estimates up to seven working days after receipt in most cases. Allow extra time for prior checks and delivery.",
        faqs: [
          apostille ? meaning : faq("Which MEA service should I request?", "Check whether the Convention applies to both countries and the document. For eligible documents an apostille can replace consular legalisation. Other cases may require standard MEA attestation and an embassy stamp."),
          faq("How can I check whether the Convention applies?", "Look up both countries in the HCCH status table. Review the effective dates, any objections and territorial coverage. Ask the issuing authority if your document is eligible."),
          faq("Can I apply online in India?", "India’s e-Sanad portal supports records available through participating digital repositories. Check whether the issuer and your specific record are covered before choosing this route."),
          original,
        ],
        comparison: legalisation,
        sources: [refs.countries, refs.india, refs.mea, refs.treaty],
      };
    }
    case "Delamination":
      return {
        summary: "Delamination removes a plastic covering from a paper certificate. DCS helps you assess the options when a recipient requires an unlaminated document.",
        turnaround: "A condition check comes first. Timing depends on the paper, the adhesive and any existing damage.",
        faqs: [
          faq("Do I have to remove the lamination?", "Check with the receiving authority first. For example, the UAE Ministry of Foreign Affairs rejects laminated documents for attestation."),
          faq("Can the paper be damaged?", "Yes. Removal can disturb paper fibres, ink or seals. Avoid peeling the layers yourself and discuss the condition of the certificate before proceeding."),
          faq("Is there an alternative to delamination?", "Ask the issuer about a replacement or a verifiable digital record. Confirm that the recipient accepts that format before ordering it."),
        ],
        sources: [refs.uae],
      };
    case "Attestation":
      return {
        ...general,
        summary: "DCS also assists with translation, university records, professional registration, ministry approvals and travel documentation.",
        faqs: [
          faq("Can DCS help me request a university transcript?", "Yes. Tell DCS which institution awarded your qualification and where the transcript is going. Check whether the recipient requires direct delivery from the university."),
          faq("Can DCS help with professional registration?", "DCS assists with documentation for nursing registration renewals, good standing certificates and healthcare authority applications. The responsible regulator determines eligibility."),
          faq("How do I request translation?", "Give DCS the source and target languages, the document type and the recipient’s instructions for certification or legal translation."),
          quote,
        ],
        sources: [refs.uae],
      };
    case "Services":
      return { ...general, summary: "Explore attestation, apostilles, credential verification, police clearance, visa stamping, delamination and UAE business services." };
    case "News":
      return { ...general, summary: "Company announcements and office updates from DCS Global Services.", sources: [] };
    default:
      return general;
  }
}
