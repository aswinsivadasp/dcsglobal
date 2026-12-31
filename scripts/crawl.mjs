// Download the public DCS page inventory. All files stay local and are never executed.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'

const site = 'https://attestationonline.com'
const dir = '.audit'
mkdirSync(dir, { recursive: true })
export const filename = (path) => dir + '/' + (path === '/' ? 'home' : path.slice(1).replace(/[/?=]/g, '_')) + '.html'
const queue = new Set(['/'])
const status = {}
let next = 0

function discover(url, parent = '/') {
  const link = URL.parse(url.replaceAll('&amp;', '&'), site + parent)
  if (!link || !['attestationonline.com', 'www.attestationonline.com'].includes(link.hostname)) return
  const path = link.pathname.replace(/\/$/, '') || '/'
  if (path.startsWith('/cms/')) return
  if (/^\/[a-z0-9-]*(\/[a-z0-9-]+)?(\.php)?$/i.test(path)) {
    queue.add(path + (path === '/news-details.php' && /^\?id=\d+$/.test(link.search) ? link.search : ''))
  }
}

async function download(path, file, attempts = 2) {
  if (existsSync(file)) {
    status[path] = JSON.parse(existsSync(file + '.json') ? readFileSync(file + '.json') : '{"status":200}')
    return readFileSync(file, 'utf8')
  }
  for (let i = 0; i < attempts; i++) {
    await wait(Math.max(0, next - Date.now()))
    next = Date.now() + 3050
    try {
      const origin = i ? 'https://www.attestationonline.com' : site
      const r = await fetch(origin + path, {signal: AbortSignal.timeout(22000), redirect: 'manual'})
      const body = await r.text()
      const info = { status:r.status, origin, redirect:r.headers.get('location') }
      status[path] = info
      console.log(Object.keys(status).length, r.status, path, body.length)
      if (info.redirect) discover(info.redirect, path)
      if (r.status >= 500 || r.status === 429 || r.status === 403) continue
      writeFileSync(file, body)
      writeFileSync(file + '.json', JSON.stringify(info))
      return body
    } catch (error) {
      console.error(path, error.message)
      status[path] = {status:'error'}
    }
  }
  return ''
}

if (import.meta.main) {
  await download('/robots.txt', dir + '/robots.txt')
  const sitemap = await download('/sitemap.xml', dir + '/sitemap.xml')
  for (const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) discover(match[1])
  async function processPath(path) {
    const html = await download(path, filename(path))
    const source = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>/ig,'')
    for (const match of source.matchAll(/<a\s[^>]*?href\s*=\s*["']([^"']+)["']/ig)) discover(match[1], path)
    writeFileSync(dir + '/status.json', JSON.stringify(status, null, 2))
    writeFileSync(dir + '/queue.json', JSON.stringify([...queue], null, 2))
  }
  await processPath('/')
  const first = [...queue].filter(p => !p.slice(1).includes('/') || p.includes('news') || p.includes('services-details'))
  for (const path of first) if (!status[path]) await processPath(path)
  for (const path of queue) if (!status[path]) await processPath(path)
}
