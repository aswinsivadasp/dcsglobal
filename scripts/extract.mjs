import { inventory } from './inventory.mjs'
import { preparation } from './preparation.mjs'
import { polish } from './editorial.mjs'
import { sourceBlocks } from './content.mjs'
import { parseDocument } from 'htmlparser2'
import { selectAll } from 'css-select'
import { textContent } from 'domutils'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { filename } from './crawl.mjs'

const origin = 'https://attestationonline.com'
const queue = JSON.parse(readFileSync('.audit/queue.json'))
const status = JSON.parse(readFileSync('.audit/status.json'))
const readPage = path => parseDocument(readFileSync(filename(path), 'utf8'))
const clean = t => (t || '').replace(/[\u200b\u00ad\ufeff]/g, '').replace(/\s+/g, ' ').trim()
const home = readPage('/')
const pageTypes = {
  '/': ['Company', 'DCS Global Services', 'Get help with certificate attestation, apostille, embassy legalisation, police clearance, visa stamping and credential verification from DCS Global Services.'],
  '/about-us': ['Company', 'About Us', 'Meet DCS Attestation Services, the international document services team helping professionals, students and businesses prepare documents for use abroad.'],
  '/contact-us': ['Company', 'Contact Us', 'Find contact numbers, email addresses and local offices for DCS Global Services in India, the UAE, Oman, Bahrain and New Zealand.'],
  '/news': ['News', 'News', 'Read service announcements, office openings and updates from DCS Global Services in India, the UAE and the Gulf.'],
  '/services': ['Services', 'Our Services', 'Explore DCS services for document attestation, apostille, visa stamping, police clearance, WES, ICAS, IQAS, UAE company formation and more.'],
  '/services-details/company-formation-services-in-uae': ['UAE Business', 'Company Formation Services in the UAE', 'Explore mainland, free zone and offshore company setup in the UAE with DCS support for registration, licences and sponsorship.'],
  '/services-details/pro-services': ['UAE Business', 'PRO Services in the UAE', 'Get support for your business in Dubai and the UAE with government approvals, immigration paperwork, visas and document services.'],
  '/attestation': ['Attestation', 'Additional Document Services', 'Ask DCS about MOFA attestation, legal translation, university transcripts, healthcare registration, family visas and other documentation services.'],
  '/attestation-of-certificate': ['Certificates', 'Certificate Attestation', 'Explore educational, personal and commercial certificate attestation with DCS. Select your certificate for details and a quote.'],
  '/hrd-attestations': ['HRD', 'HRD Attestation', 'Find state-specific HRD attestation support in India for educational certificates, university checks and authentication before overseas use.'],
  '/mea-attestation': ['MEA', 'MEA Attestation', 'Compare MEA attestation and apostille in India and learn how state authentication and Ministry of External Affairs processing fit together.'],
  '/apostille-attestation': ['Apostille', 'Apostille Attestation', 'Learn when to request an apostille for your personal or educational documents. Ask DCS to check the route for your destination.'],
  '/countries-attestation': ['Countries', 'Attestation by Country', 'Select a country for document attestation support. DCS can check the authentication route for the issuing country and intended use.'],
  '/embassy-attestation': ['Embassy', 'Embassy Attestation', 'Find embassy attestation services by destination and ask DCS about the documents and verification steps for your certificate.'],
  '/police-clearance-certificate-pcc': ['PCC', 'Police Clearance Certificate (PCC)', 'Explore police clearance support for the UAE, Bahrain, Oman, Saudi Arabia, Kuwait and Qatar. Ask DCS about your country of residence.'],
  '/delamination': ['Delamination', 'Certificate Delamination', 'Find out when certificate lamination removal is requested and why original documents need careful handling. Ask DCS about your certificate.'],
  '/visa-stamping': ['Visa', 'Visa Stamping', 'Choose the embassy for your visa stamping enquiry. Check which documents to prepare and request an estimate from DCS Global Services.'],
  '/wes-verification': ['WES', 'WES Verification', 'Find World Education Services (WES) verification support for academic credentials and official university transcripts by country of study.'],
  '/icas-verification': ['ICAS', 'ICAS Verification', 'Choose your university country to explore DCS support with academic records, transcript requests and preparation for ICAS assessment.'],
  '/iqas-verification': ['IQAS', 'IQAS Verification', 'Choose your university country for help preparing transcripts, academic records and other documents for an IQAS assessment.'],
  '/news-details/dcs-global-services-extended-in-all-emirates-of-uae-': ['News', 'DCS Global services extended in all emirates of UAE', 'DCS announced the expansion of attestation services across the UAE, with dedicated support in all emirates.'],
  '/news-details/launching-new-office': ['News', 'Launching new office', 'Read the DCS Global Services announcement about the opening of a new office.'],
}
const children = {
  'attestation-of-certificate-details':'Certificates',
  'hrd-attestation-details':'HRD',
  'countries-attestation-details':'Countries',
  'embassy-attestation-details':'Embassy',
  'visa-stamping-details':'Visa',
  'pcc-details':'PCC',
  'wes-details':'WES',
  'icas-details':'ICAS',
  'iqas-details':'IQAS',
}
const redirects = {
  '/index.php':'/',
  '/services-details/1':'/services-details/company-formation-services-in-uae',
  '/services-details/2':'/services-details/pro-services',
  '/services-details/services.php':'/services',
  '/visa-stamping-details':'/visa-stamping',
  ...Object.fromEntries(['/hrd-attestations', '/embassy-attestation', '/visa-stamping', '/attestation-of-certificate', '/delamination', '/news'].map(p => [p+'.php',p]))
}
const aliases = {
  ...redirects, '/news-details.php?id=5':'/news-details/dcs-global-services-extended-in-all-emirates-of-uae-',
  '/news-details.php?id=4':'/news-details/launching-new-office',
}
const titleByPath = new Map()
const specials = new Set()
for (const a of selectAll('a[href]', home)) {
  const path = URL.parse(a.attribs.href,origin)?.pathname
  const title = clean(textContent(a)).replace(/\s*>$/, '')
  if (path === '/attestation' && title !== 'Attestation') specials.add(title.replace('Mofa','MOFA'))
  if (!titleByPath.has(path) && title) titleByPath.set(path,title)
}
function serviceTitle(raw) {
  return raw.replace(/\s*\|.*/,'').replace('Atterney','Attorney').replace('Clearence','Clearance')
    .replace('Bonafied','Bonafide').replace('Asociation','Association').replace('Pradhesh','Pradesh')
    .replace('Verifcation','Verification').replace('Non Educational','Non-Educational')
    .replace('B.COM','B.Com').replace('M.COM','M.Com').replace('M.ED','M.Ed')
    .replace('B Ed','B.Ed').replace('BSC','BSc').replace('MSC','MSc').replace('PHD','PhD')
    .replace('(B&H)',' (BiH)').replace('Verification For Indian University','Verification for Universities in India').replace('Verification for University in','Verification for Universities in').replace(/ in (UK|USA|Netherlands)$/,' in the $1').replace('Visa Stamping By ','Visa Stamping by ').replace('Issuing PCC From Bahrain','Police Clearance (PCC) from Bahrain').replace('Issuing PCC From Sultanate Of Oman','Police Clearance (PCC) from Oman').replace('Netherland Attestation', 'Netherlands Attestation')
}
function serviceDescription(title, group) {
  if (group === 'Certificates') return 'Get help with ' + title + ' from DCS Global Services. Check what to prepare, where to submit it and how to request a quote.'
  if (group === 'HRD') return 'Ask DCS about ' + title + ', university verification and state authentication for your educational certificates.'
  if (group === 'Countries') return 'Find ' + title + ' support from DCS Global Services. Check how the place of issue and destination affect the steps for your document.'
  if (group === 'Embassy') return 'Explore ' + title + ' with DCS. Confirm the required supporting documents, consular steps and timing for your application.'
  if (group === 'PCC') return title + ' with DCS Global Services. Check the identification and application documents required for police clearance.'
  if (group === 'Visa') return 'Ask DCS about ' + title + ', required paperwork, submission options and the timing for your visa category.'
  return 'Get help with ' + title + '. Ask DCS about official transcripts and academic records for your assessment.'
}
// Link the same place across services while retaining the original parent index.
function locationKey({group,title,path}) {
  if (path.split('/').length !== 3 || !['Countries','Embassy','PCC','Visa','WES','IQAS','ICAS'].includes(group)) return ''
  const place = title
    .replace(/^(?:Visa Stamping by |Police Clearance \(PCC\) from |\w+ Verification for Universities in )/, '')
    .replace(/(?: Embassy)? Attestation$| Embassy$| Visa Stamping$/,'')
    .toLowerCase().replace(/^the /,'')
  return ( { 'saudi':'saudi arabia','australian':'australia', 'russian':'russia'} )[place] || place
}
const pages = queue.filter(path => !aliases[path] && (pageTypes[path] || children[path.split('/')[1]])).map(path=>{
  const group = pageTypes[path]?.[0] || children[path.split('/')[1]]
  const title = pageTypes[path]?.[1] || serviceTitle(titleByPath.get(path) || path.split('/').at(-1).replaceAll('-',' '))
  const description = pageTypes[path]?.[2] || serviceDescription(title, group)
  return {path, title, description, group, blocks:[], links:[]}
})
const pending = pages.filter(p=>!existsSync(filename(p.path)) || status[p.path]?.status!==200)
if (pending.length && !process.argv.includes('--partial')) throw Error('Crawl is incomplete. Check .audit/status.json before changing production data.')
const linksByPlace = new Map()
for (const page of pages) {
  const key = locationKey(page)
  if (!key) continue
  if (!linksByPlace.has(key)) linksByPlace.set(key, [])
  linksByPlace.get(key).push(page)
}
mkdirSync('data',{recursive:true})
writeFileSync('data/redirects.json', JSON.stringify(Object.entries(redirects).map(([source,destination]) => ({source, destination})),null,2)+'\n')
for (const page of pages) {
  const { path, group } = page
  if (existsSync(filename(path))) page.blocks=sourceBlocks(readPage(path),path,specials)
  if (page.blocks.length) polish(page)
  else page.blocks = preparation(page)
  const related = pages.filter(p => p.path !== path && (
    path === '/' ? !p.path.slice(1).includes('/') :
    path === '/services' ? (!p.path.slice(1).includes('/') || p.group === 'UAE Business') && !['Company','News'].includes(p.group) :
    path === '/attestation' ? ['/attestation-of-certificate','/embassy-attestation','/delamination','/services-details/company-formation-services-in-uae'].includes(p.path) :
    p.group === group && group !== 'Company' && (group === 'UAE Business' || p.path.slice(1).includes('/') !== path.slice(1).includes('/'))
  ))
  const matching = linksByPlace.get(locationKey(page)) ?? []
  related.push(...matching.filter(p => p.group !== group))
  if (path.includes('/attestation-of-certificate-details/') && page.blocks[0]?.text==='Before you request a quote') {
    const family = /resolution|company-document|memorandum|chamber/.test(path) ? 'commercial-company' :
      /power-of|experience|police|death|divorce|internship|marriage|birth|medical/.test(path) ? 'non-educational' : 'educational'
    const category = pages.find(p => p.path==='/attestation-of-certificate-details/'+family+'-certificate-attestation')
    if (category) related.push(category)
  }
  page.links = related.map(({path, title}) => ({path, title}))
}
if (new Set(pages.map(p=>p.title)).size !== pages.length || new Set(pages.map(p=>p.description)).size !== pages.length) throw Error('Titles and descriptions must be unique')
for (const {path, blocks} of pages) {
  if (blocks.some(({text})=>!text || /lorem ipsum|recent settlements|drunk driver|uro[ -]?gulf|<script|\.php\b|DOWNLOAD FORM|We are here to help you/i.test(text))) {
    throw Error('Review unexpected content before publishing ' + path)
  }
}
writeFileSync('data/pages.json', JSON.stringify(pages,null,2)+'\n')
console.log('Pages:',pages.length, 'Redirects:',Object.keys(redirects).length)
inventory(pages, aliases, queue, status)
