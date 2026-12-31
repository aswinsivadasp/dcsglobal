// Offline smoke tests for the static HTML, metadata and resources emitted by next build.
import { strict as assert } from 'node:assert'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { parseDocument } from 'htmlparser2'
import { selectAll, selectOne } from 'css-select'
import { textContent } from 'domutils'

const origin = 'https://attestationonline.com'
const output = '.next/server/app'
const read = path => readFileSync(path, 'utf8')
const pages = JSON.parse(read('data/pages.json'))
const paths = new Set(pages.map(page => page.path))
const urls = new Set(pages.map(page => origin + page.path))
const normal = value => value?.replace(/\s+/g, ' ').trim()
const errors = []
const titles = new Set(), descriptions = new Set(), resources = new Set()
const links = new Map(), anchors = new Map(), offices = new Map()
let questions = 0, services = 0, internalLinks = 0

if (!existsSync(output + '/index.html')) {
  console.error('No production pages found. Run npm run build before npm test.')
  process.exit(1)
}

function check(label, task) {
  try { task() }
  catch (error) { errors.push(label + ' — ' + error.message.slice(0, 440)) }
}

function asset(href) {
  let url = new URL(href, origin)
  if (url.pathname === '/_next/image') url = new URL(url.searchParams.get('url'), origin)
  assert.equal(url.origin, origin, 'Unexpected external asset ' + href)
  const path = url.pathname
  if (resources.has(path)) return
  const file = 'public' + path
  assert.ok(statSync(file).isFile() && statSync(file).size > 0, 'Missing or empty file ' + path)
  if (/\.pdf$/i.test(path)) assert.ok(readFileSync(file).subarray(0, 5).equals(Buffer.from('%PDF-')), 'Invalid PDF header ' + path)
  resources.add(path)
}

function checkMetadata(doc, page, url) {
  function meta(key) {
    const fields = selectAll('head meta[name="'+key+'"],head meta[property="'+key+'"]', doc)
    assert.equal(fields.length, 1, 'Expected a single ' + key)
    const value = normal(fields[0].attribs.content)
    assert.ok(value, 'Empty metadata field ' + key)
    return value
  }
  const titleTags = selectAll('head title', doc)
  const title = normal(textContent(titleTags))
  const description = meta('description')
  assert.ok(titleTags.length === 1 && title && !titles.has(title), 'Missing or repeated title ' + title)
  assert.ok(!descriptions.has(description), 'Repeated description')
  assert.equal(description, normal(page.description), 'Description differs from page data')
  titles.add(title)
  descriptions.add(description)
  const canonical = selectAll('head link[rel="canonical"]', doc)
  assert.equal(canonical.length, 1, 'Expected one canonical link')
  assert.equal(new URL(canonical[0].attribs.href).href, url, 'Incorrect canonical')
  assert.equal(new URL(meta('og:url')).href, url, 'Incorrect OG URL')
  assert.ok(['website', 'article'].includes(meta('og:type')))
  assert.ok(['summary_large_image', 'summary'].includes(meta('twitter:card')))
  for (const platform of ['og', 'twitter']) {
    assert.equal(meta(platform+':title'), title)
    assert.equal(meta(platform+':description'), description)
    asset(new URL(meta(platform+':image')).href)
  }
}

function checkSchema(doc, page, url) {
  const schema = selectAll('script[type="application/ld+json"]', doc)
  assert.equal(schema.length, 1, 'Expected a single linked data graph')
  const data = JSON.parse(textContent(schema[0]))
  assert.equal(data['@context'], 'https://schema.org')
  const nodes = data['@graph']
  const ids = new Set(nodes.map(node => node['@id']))
  assert.ok(ids.size === nodes.length && !ids.has(undefined), 'Missing or duplicate JSON-LD node ID')
  const all = type => nodes.filter(node => node['@type'] === type)
  function one(type) {
    const found = all(type)
    assert.equal(found.length, 1, 'Expected exactly one ' + type)
    return found[0]
  }
  const org = one('Organization'), site = one('WebSite'), web = one('WebPage')
  assert.ok(org.name && org.email && org.telephone)
  asset(org.logo)
  assert.equal(site.publisher['@id'], org['@id'])
  assert.equal(web.isPartOf['@id'], site['@id'])
  assert.equal(web.url, url)
  assert.equal(web.name, page.title)
  const crumbs = one('BreadcrumbList')
  assert.equal(web.breadcrumb['@id'], crumbs['@id'])
  const trail = crumbs.itemListElement
  assert.equal(trail[0].item, origin + '/')
  assert.equal(trail.at(-1).item, url)
  trail.forEach((item,i) => {
    assert.ok(item['@type'] === 'ListItem' && item.name && item.position === i+1 && urls.has(item.item), 'Invalid breadcrumb ' + (i+1))
  })

  const directoryOrService = !['Company','News'].includes(page.group)
  if (directoryOrService && page.path !== '/services') {
    const service = one('Service')
    assert.equal(service.provider['@id'], org['@id'])
    assert.equal(service.mainEntityOfPage['@id'], web['@id'])
    assert.equal(service.url, url)
    assert.equal(service.name, page.title)
    assert.ok(service.serviceType && normal(service.description))
    asset(service.image)
    services++
  }

  // Native details are available without JS. Check both sides, including answers.
  const rendered = selectAll('#faq details', doc)
  if (directoryOrService || page.path === '/' || rendered.length || all('FAQPage').length) {
    const items = one('FAQPage').mainEntity
    assert.ok(items.length > 0 && items.length === rendered.length, 'FAQ count does not match the page')
    const unique = new Set()
    items.forEach((item,i) => {
      const answer = item.acceptedAnswer, question = normal(item.name), row = rendered[i]
      assert.ok(question && !unique.has(question), 'Duplicate or empty FAQ question ' + question)
      unique.add(question)
      assert.ok(item['@type'] === 'Question' && answer['@type'] === 'Answer' && normal(answer.text))
      assert.equal(normal(textContent(selectAll('summary', row))), question, 'FAQ question differs at ' + (i+1))
      assert.equal(normal(textContent(selectAll('p', row))), normal(answer.text), 'FAQ answer differs for ' + question)
      questions++
    })
  }

  if (['/','/contact-us'].includes(page.path)) {
    const branches = all('LocalBusiness')
    const cards = selectAll('#branches article[id]', doc)
    assert.equal(branches.length, cards.length, 'Branch count does not match the visible offices')
    for (const branch of branches) {
      const id = new URL(branch.url).hash.slice(1)
      const matches = cards.filter(el => el.attribs.id === id)
      const address = branch.address
      assert.equal(matches.length, 1, 'Expected one branch card for ' + id)
      const card = matches[0]
      assert.equal(branch.parentOrganization['@id'], org['@id'])
      assert.ok(address['@type'] === 'PostalAddress' && address.addressCountry && address.addressLocality)
      assert.ok(textContent(selectAll('address', card)).includes(address.addressLocality), 'Missing locality for ' + id)
      const details = textContent(card)
      for (const email of branch.email) assert.ok(details.includes(email), 'Missing branch email for ' + id)
      if (branch.telephone) assert.ok(details.includes(branch.telephone), 'Missing phone for ' + id)
      if (offices.has(id)) assert.deepEqual(branch, offices.get(id), 'Branch data differs for ' + id)
      offices.set(id, branch)
    }
  }
}

for (const page of pages) {
  const path = page.path, url = origin + path
  check(path, () => {
    const doc = parseDocument(read(output + (path === '/' ? '/index' : path) + '.html'))
    assert.equal(selectAll('main', doc).length, 1, 'Expected one main landmark')
    const heading = selectOne('main h1', doc)
    const title = heading && normal(textContent(heading))
    assert.ok(selectAll('h1', doc).length === 1 && title, 'Expected one H1 in main')
    if (path !== '/') assert.equal(title, page.title)
    if (!['Company', 'News'].includes(page.group)) {
      const blocks = selectAll('.details-body .prose :is(p,li,h2,h3,blockquote)', doc)
      assert.deepEqual(blocks.map(el => ({ type: el.name === 'blockquote' ? 'quote' : el.name, text: textContent(el) })),
        page.blocks, 'Service copy differs from the current catalogue')
    }
    let level = 0
    for (const el of selectAll('main :is(h1,h2,h3,h4,h5,h6)', doc)) {
      const next = Number(el.name.slice(1))
      assert.ok(next <= 3 && next <= level + 1, 'Invalid heading order at ' + textContent(el))
      level = next
    }
    const ids = selectAll('[id]', doc).map(el => el.attribs.id)
    anchors.set(path, new Set(ids))
    assert.equal(anchors.get(path).size, ids.length, 'Duplicate HTML IDs')
    const targets = []
    links.set(path, targets)
    for (const a of selectAll('a[href]', doc)) {
      const target = new URL(a.attribs.href, url)
      if (target.origin !== origin) continue
      internalLinks++
      if (paths.has(target.pathname)) targets.push(target)
      else if (!['/sitemap.xml','/robots.txt','/llms.txt'].includes(target.pathname)) asset(target.href)
    }
    for (const img of selectAll('img[src]', doc)) asset(img.attribs.src)
    check(path + ' metadata', () => checkMetadata(doc, page, url))
    check(path + ' schema', () => checkSchema(doc, page, url))
  })
}

check('Site navigation', () => {
  for (const [source, targets] of links) {
    for (const {pathname,hash} of targets) {
      if (hash) assert.ok(anchors.get(pathname)?.has(decodeURIComponent(hash.slice(1))), source+' links to missing '+pathname+hash)
    }
  }
  const reachable = new Set(['/'])
  for (const path of reachable) for (const target of links.get(path) || []) reachable.add(target.pathname)
  assert.deepEqual(reachable, paths, 'Pages unreachable from home: '+ [...paths].filter(p=>!reachable.has(p)).join(', '))
  for (const name of readdirSync('public/cms/uploads').filter(name=>/\.pdf$/i.test(name))) {
    assert.ok(resources.has('/cms/uploads/' + name), 'Unlinked PDF ' + name)
  }
})

check('Sitemap and robots', () => {
  const xml = parseDocument(read(output+'/sitemap.xml.body'), {xmlMode:true})
  const locations = selectAll('urlset > url > loc', xml, {xmlMode:true}).map(el => textContent(el).trim())
  assert.equal(locations.length, pages.length)
  assert.deepEqual(new Set(locations), urls, 'Sitemap must list every canonical page exactly once')
  assert.ok(read(output+'/robots.txt.body').includes('Sitemap: ' + origin + '/sitemap.xml'))
})

check('llms.txt', () => {
  const llms = read(output+'/llms.txt.body')
  const listed = new Set([...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(m=>m[1]))
  for (const url of urls) assert.ok(listed.has(url), 'Missing page ' + url)
  for (const id of ['dubai','trivandrum','delhi','kottayam','chennai','muscat','bahrain','thrissur','kollam','wellington']) {
    assert.ok(offices.has(id),'Required DCS office missing from schema: '+id)
  }
  for (const office of offices.values()) {
    assert.ok(listed.has(office.url) && llms.includes(office.address.addressLocality), 'Missing office ' + office.url)
    for (const email of office.email) assert.ok(llms.includes(email), 'Missing email ' + email)
    if (office.telephone) assert.ok(llms.includes(office.telephone), 'Missing phone ' + office.telephone)
  }
  assert.ok(llms.includes('https://wa.me/'), 'Missing WhatsApp contact')
  for (const item of pages.find(p=>p.path==='/attestation').blocks.filter(b=>b.type==='li')) {
    assert.ok(llms.includes(item.text), 'Missing service ' + item.text)
  }
})

check('Search index', () => {
  const entries = JSON.parse(read(output+'/search-index.json.body'))
  assert.deepEqual(new Set(entries.map(p=>p.path)), paths)
  assert.equal(entries.length, pages.length)
})

check('Permanent redirects', () => {
  const rules = JSON.parse(read('.next/routes-manifest.json')).redirects
  const aliases = JSON.parse(read('data/redirects.json'))
  for (const {source,destination} of aliases) {
    assert.ok(paths.has(destination) && rules.some(r=>r.source===source && r.destination===destination && r.statusCode===308), 'Incorrect redirect for '+source)
  }
  for (const [id,slug] of [['4','launching-new-office'],['5','dcs-global-services-extended-in-all-emirates-of-uae-']]) {
    assert.ok(rules.some(r=>r.source==='/news-details.php' && r.statusCode===308 && r.destination==='/news-details/'+slug &&
      r.has?.some(h=>h.type==='query' && h.key==='id' && h.value===id)), 'Missing legacy news redirect '+id)
  }
})

if (errors.length) {
  console.error(errors.slice(0,25).join('\n'))
  console.error(errors.length + ' failed checks. Rebuild after changes with npm run build.')
  process.exitCode = 1
} else {
  const pdfCount = [...resources].filter(name=>name.endsWith('.pdf')).length
  console.log('Verified '+pages.length+' pages, '+services+' Service entities, '+questions+' FAQ pairs and '+offices.size+' offices.')
  console.log('Checked '+internalLinks+' internal links, '+pdfCount+' PDFs, images, redirects, sitemap, robots, llms.txt and search index.')
}
