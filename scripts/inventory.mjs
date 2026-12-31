import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs'
import { parseDocument } from 'htmlparser2'
import { selectAll, selectOne } from 'css-select'
import { removeElement, textContent } from 'domutils'
import { filename } from './crawl.mjs'

const domain = 'https://attestationonline.com'
const clean = value => (value || '').replace(/\s+/g,' ').trim()
const safe = value => clean(value).replace(/\|/g, '&#124;').replace(/</g, '&lt;')
const sum = (rows, fn) => rows.filter(fn).length
const count = (rows, fn) => {
  const values = new Map()
  for (const row of rows) {
    const key = fn(row)
    if (key) values.set(key, (values.get(key) || 0) + 1)
  }
  return values
}

function sourceAudit({path,group}) {
  const file = filename(path)
  if (!existsSync(file)) return {path,group,missing:true}
  const doc = parseDocument(readFileSync(file, 'utf8'))
  const meta = key => clean(selectOne('meta[name="'+key+'"], meta[property="'+key+'"]', doc)?.attribs.content)
  const schema = []
  for (const el of selectAll('script[type="application/ld+json"]', doc)) {
    try { schema.push(JSON.parse(textContent(el))['@type']) } catch { schema.push('invalid') }
  }
  const headings = selectAll('h1', doc)
  const data = {
    path, group,
    title:clean(textContent(selectOne('title', doc) ?? [])),
    desc:meta('description'),
    descTags:selectAll('meta[name="description"]', doc).length,
    canonical:clean(selectOne('link[rel="canonical"]', doc)?.attribs.href),
    heading:clean(textContent(headings[0] ?? [])),
    h1:headings.length,
    openGraph:!!(meta('og:title') && meta('og:description') && meta('og:image')),
    twitter:!!meta('twitter:card'),
    schema,
    problemPdf:selectAll('.pdf-dwnld', doc).some(el => {
      const href = el.attribs.href
      return !href || /\/uploads\/?$|\.php/i.test(href)
    }),
  }
  selectAll('script, style, form, .consalt-form, .pdff, .hidden, #social, #msg, #loading1, .practice-sidebar', doc).forEach(removeElement)
  const details = selectAll('.prac-det-inner', doc)
  data.detail = details.length > 0
  data.text = clean(textContent(details))
  return data
}

export function inventory(pages, aliases, queue, status) {
  const report = pages.map(sourceAudit)
  const rows = report.filter(x=>!x.missing)
  const documents = readFileSync('.audit/sitemap.xml','utf8')
  const docs = [...documents.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
  const pdfs = docs.filter(s=>s.endsWith('.pdf'))
  const descriptions = count(rows,r=>r.desc)
  const names = count(rows,r=>r.title)
  const bodies = count(rows,r=>r.text)
  const aliasList = Object.entries(aliases).filter(([key])=>queue.includes(key))
  const pathMap = new Map(pages.map(p=>[p.path,p]))
  const routeLine = p => '[' + p + '](' + domain + p + ')'
  const issue = r => {
    if (r.missing) return 'Pending'
    const flags = []
    if (!r.title) flags.push('no title')
    else if (names.get(r.title) > 1) flags.push('shared title')
    if (!r.desc) flags.push('no description')
    if (r.descTags>1) flags.push('multiple descriptions')
    if (descriptions.get(r.desc) > 1) flags.push('shared description')
    if (!r.canonical) flags.push('no canonical')
    else if (r.canonical !== domain+r.path) flags.push('canonical differs')
    if (r.h1 !== 1) flags.push(r.h1 + ' H1')
    if (r.problemPdf) flags.push('invalid form link')
    if (r.detail && !r.text) flags.push('form only')
    else if (bodies.get(r.text) > 1) flags.push('shared text')
    return flags.join(', ') || '—'
  }
  const notes = [
    '# DCS Global Services URL audit',
    '',
    'Crawl date 30 December 2026. This inventory covers the public DCS pages on [attestationonline.com]('+domain+'/). It counts source HTML before JavaScript, excluding comments. It cannot establish search traffic, rankings, backlink coverage or private and unlinked routes.',
    '',
    '## Discovery and coverage',
    '',
    '- The [published sitemap]('+domain+'/sitemap.xml) lists ' + docs.length + ' locations, including ' + pdfs.length + ' PDFs. Its dates are from December 2021. We combined its page links with internal anchors discovered on the homepage and successive pages.',
    '- The migration includes ' + pages.length + ' canonical DCS pages. ' + rows.length + ' source pages were read, including ' + sum(rows,r=>status[r.path]?.status===200) + ' HTTP 200 responses. The alias table maps a further ' + aliasList.length + ' discovered URLs.',
    '- The [crawler rules]('+domain+'/robots.txt) allow the site and specify a three-second crawl delay. They also list 15 unrelated XML filenames alongside sitemap.xml. These unverified feeds and CMS upload directories are outside the DCS page set. Review them and any non-image uploads on the old host before moving traffic.',
    '- The crawler requested public pages serially. It extracted text without executing source code, following download links or submitting any forms. The page table shows original document titles, final page names and HTTP results. The alias table includes malformed navigation targets even where the original request returned an error.',
    '',
    '## Source findings',
    '',
    '| Check | Number of pages |',
    '| --- | ---: |',
    ...[
      ['Missing or empty document title', r=>!r.title],
      ['Document title also used on another page', r=>names.get(r.title)>1],
      ['Missing or empty meta description', r=>!r.desc],
      ['Multiple meta description tags', r=>r.descTags>1],
      ['Description also used on another page', r=>descriptions.get(r.desc)>1],
      ['Missing or empty canonical', r=>!r.canonical],
      ['Non-empty canonical differing from public URL', r=>r.canonical && r.canonical!==domain+r.path],
      ['No H1', r=>r.h1===0],
      ['More than one H1', r=>r.h1>1],
      ['Missing one or more Open Graph title, description or image fields', r=>!r.openGraph],
      ['Missing Twitter card type', r=>!r.twitter],
      ['LocalBusiness schema present', r=>r.schema.includes('LocalBusiness')],
      ['Service schema present', r=>r.schema.includes('Service')],
      ['FAQPage schema present', r=>r.schema.includes('FAQPage')],
      ['BreadcrumbList schema present', r=>r.schema.includes('BreadcrumbList')],
      ['Download button points to an upload directory or PHP filename', r=>r.problemPdf],
      ['Detail template without copy beyond its enquiry form', r=>r.detail&&!r.text],
      ['Non-empty detail copy shared verbatim with at least one other page', r=>bodies.get(r.text)>1],
    ].map(([label,fn])=>'| '+label+' | '+sum(rows,fn)+' |'),
    '',
    'The original navigation repeats hundreds of links for desktop and mobile. The services index links to two numeric records that return only the surrounding template. The news links on the homepage have the same problem. A blank visa menu item links to a missing index. In addition, the legacy LocalBusiness object combines an Indian number with a partial Dubai street address. Check [branch reconciliation](contacts.md) before launch.',
    '',
    '## Content decisions',
    '',
    '- Original service names, document lists, explanatory text, timelines and geography were the starting point. Headings, punctuation, broken lines, obvious misspellings and duplicates were normalised. Historic spellings remain in URLs, including the final hyphen in the UAE announcement. New titles, descriptions, summaries, FAQs and comparison tables are editorial additions.',
    '- Home and About retain the company profile and services with copy edits for clarity. About’s hidden legal template was replaced with short vision and mission sections. News articles retain the two announcements dated 06/09/2019. Home counters and testimonials originate from the DCS homepage.',
    '- ' + sum(rows,r=>r.group==='Certificates' && r.detail&&!r.text) + ' certificate pages previously contained a title and an enquiry form with no explanation. New questions in scripts/preparation.mjs help clients identify the certificate and recipient. The additional services page collects the 22 service names previously linked to one blank form.',
    '- Country pages repeated a reference to Australian processing regardless of origin. The replacement uses the actual issuing location. The Odisha page included an unrelated state and vendor, and Kerala repeated a checklist. The Qatar and Libya embassy guides included the wrong missions. Those artifacts were corrected. Timelines and supporting requirements still require operational review before publication.',
    '- The 25 embassy pages that had no body use service guidance, FAQs and related links. We retained the original checklists where possible. The Kazakhstan page pointed to an Indian visa portal, so it now lists questions to ask the mission. We also removed a broken Brazil application address and corrected country references on the Nigeria, Azerbaijan, ICAS UK and IQAS UK pages. The two Netherlands URLs retain distinct page headings, and the shorter path now includes additional guidance on family and employment documents.',
    '- Obsolete apostille country totals were removed. The historical list remains labelled. Verify applicability in the [Hague Conference status table](https://www.hcch.net/en/instruments/conventions/status-table/?cid=41). WES membership wording was checked against the [Alliance of Credential Evaluation Services of Canada](https://www.canalliance.org/en/).',
    '- Unsafe or empty legacy download destinations were excluded. The four PDFs referenced by the sitemap were checked separately and preserved at their original paths. WES detail pages also link a newer filename outside that sitemap. See [download verification and limitations](downloads.md).',
    '',
    '## Page families',
    '',
    '| Family | Pages |',
    '| --- | ---: |',
    ...[...count(pages,p=>p.group)].map(([key,n])=>'| '+key+' | '+n+' |'),
    '',
    '## Page inventory',
    '',
    'The findings column focuses on page-specific gaps. Counts above cover shared template issues. “Form only” refers to the original body after excluding repeated contact and sidebar content. A dash in a title cell indicates an empty document title.',
    '',
    '| Public path | HTTP | Original title | New page name | Findings |',
    '| --- | ---: | --- | --- | --- |',
    ...report.map(r=>[routeLine(r.path),status[r.path]?.status??'—',safe(r.title)||'—',safe(pathMap.get(r.path).title),issue(r)].join(' | ')).map(s=>'| '+s+' |'),
    '',
    '## Redirects and repairs',
    '',
    '| Source | HTTP | Canonical destination |',
    '| --- | ---: | --- |',
    ...aliasList.map(([old,path])=>'| '+routeLine(old)+' | '+(status[old]?.status??'—')+' | '+path+' |'),
    '',
    '## Legacy PDF paths',
    '',
    ...pdfs.map(url=>'- '+new URL(url).pathname),
    '- /cms/uploads/wes_new.pdf (linked only by service pages)',
    '',
    '## Reproduction',
    '',
    'Use Node.js 24. Run `node scripts/crawl.mjs` from a clean checkout to populate the local .audit cache. Then run `node scripts/extract.mjs` to regenerate this file, data/pages.json and data/redirects.json. The live website can change. Review all differences before adopting a later crawl. Normal builds use the checked-in data and never call the original host.',
    '',
  ]
  mkdirSync('docs',{recursive:true})
  writeFileSync('docs/inventory.md',notes.join('\n'))
  writeFileSync('.audit/metrics.json', JSON.stringify(report,null,2))
}
