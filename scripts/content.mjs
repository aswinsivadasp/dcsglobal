// Keep editorial text only. Never include CMS HTML, network embeds or downloaded objects.
import { selectAll } from 'css-select'
import { nextElementSibling, removeElement, textContent } from 'domutils'

const clean = str => str.replace(/\s+/g,' ').replace(/[\u200b\u00ad\ufeff]/g,'').trim()
const titles = {
  'WHAT IS CERTIFICATE ATTESTATION:': 'What is certificate attestation?',
  'NEED FOR CERTIFICATE ATTESTATION:': 'Why is certificate attestation needed?',
  'MAINLAND COMPANY SET UP':'Mainland company setup',
  'FREE ZONE COMPANY SETUP':'Free zone company setup',
  'OFFSHORE COMPANY SETUP':'Offshore company setup',
  'WES VERIFICATION & ATTESTATION PROCESS:':'WES verification and attestation process',
  'List of Apostille Countries': 'Countries listed in the DCS apostille guide',
  'Steps of Attestation:':'Possible attestation steps',
}
function editorial(text) {
  if (titles[text]) return titles[text]
  return text.replace(/cita+ies/gi,'cities').replace(/\bpreticular\b/ig,'particular').replace(/\bcertificte\b/ig,'certificate')
    .replace(/\s+([.,?])/g,'$1').replace(/([a-z]{3,})\.([A-Z][a-z]+)/g,'$1. $2')
    .replace(/105 member-countries of the Convention/g,'countries where the Convention applies')
    .replace(/Any document Apostilled in one member country is acceptable in all the other 104 member-countries[^.]+\./g,'Check that the 1961 Apostille Convention applies between the issuing country and the destination and that it covers your document. This can remove the need for separate embassy legalisation.')
    .replace('Certificate attestation is compulsory when','Certificate attestation may be required when')
    .replace('Certificate attestation is mandatory requirement','Certificate attestation may be a requirement')
    .replace('of educational certificates is mandatory','of educational certificates may be required')
    .replace('WES offers gas its own demands','WES has its own demands')
    .replace('Through WES report can give you the right to seek professional licensing', 'A WES report may support an application for professional licensing.')
    .replace('It is not a profit organization','WES is a nonprofit organization')
    .replace('WES document evaluation is not needed if you have completed your studies at the universities of foreign countries.', 'Ask the receiving institution whether you need a WES evaluation for your qualifications.')
    .replace('WES Canada is accredited by the Alliance of Credential Evaluation Services of Canada (ACESC). ACESC provides non-binding advisory options by converting foreign academic documents into Canadian equivalents', 'WES Canada is a member of the Alliance of Credential Evaluation Services of Canada (ACESC). A WES assessment compares international academic credentials with Canadian qualifications.')
    .replace('original documents//true copies','original documents or true copies')
    .replace('Without attestation of certificates, you can\'t think of getting a visa or a passport.','Some visa applications may require attested certificates.')
    .replace('birth-certificate-attestation','birth certificates')
    .replace('DCS Attestation Services an established company','DCS Attestation Services is an established company')
    .replace('consistent, hasty and cost effective','consistent, prompt and cost-effective')
}

function walkContent(roots) {
  const blocks = []
  function add(type, value, bold) {
    const str = clean(value)
    if (!str) return
    if (bold && type==='p' && /^\d+\.\s/.test(str) && str.length < 110) {
      type = 'h2'
    } else if (/^(?:[•●▪]|\d+\.\s|Step \d+[:.])/i.test(str)) {
      type = 'li'
      if (/Step \d+[:.].+[:.]$/i.test(str) && str.length < 65 && bold) type = 'h3'
    } else if ((bold && str.length < 115 && type === 'p') || titles[str]) {
      type = 'h2'
    }
    let text = editorial(str.replace(/^([•●▪]|\d+\.)\s*/, ''))
    if (text.startsWith('the country of their choice') && blocks.length) {
      blocks.at(-1).text += ' ' + text
      return
    }
    if (type === 'h2' || type === 'h3') text = text.replace(/:$/, '')
    if (text && !/^[-:,.\s]*$/.test(text)) blocks.push({type, text})
  }

  function visit(el, inherited='p') {
    if (el.type === 'comment') return
    const tag = el.name
    let kind = inherited
    if (/^h[1-6]$/.test(tag)) kind = /^h[1-4]$/.test(tag) ? 'h2' : 'h3'
    if (tag === 'li') kind = 'li'
    let buffer = '', emphasis = false
    function flush() {
      add(kind,buffer,emphasis)
      buffer = ''
      emphasis = false
    }
    function accumulate(node, strong = false) {
      if (node.type === 'text') {
        if (!clean(buffer) && clean(node.data)) emphasis = strong
        buffer += node.data
        return
      }
      if (node.type !== 'tag') return
      if (node.name === 'br') {
        flush()
      } else if (/^(?:div|section|article|p|ul|ol|li|h[1-6]|tr|td|th|blockquote|hr)$/.test(node.name)) {
        flush()
        visit(node,kind)
      } else {
        for (const item of node.children) accumulate(item,strong || node.name === 'strong' || node.name === 'b')
      }
    }
    for (const node of el.children ?? []) accumulate(node)
    flush()
  }
  for (const el of roots) visit(el)
  return blocks
}

export function sourceBlocks(doc, path, specials) {
  const find = selector => selectAll(selector, doc)
  find('script, style, form, iframe, noscript, .hidden, .consalt-form, .pdff, .practice-sidebar, .lawer-sidebar, .g-recaptcha, #social, #loading1, #msg, .clint-logo-3').forEach(removeElement)
  if (path === '/') {
    const blocks = walkContent(find('.about_us, .about-3-part'))
    blocks.push({type:'h2',text:'Client testimonials'})
    for (const el of find('.testimonial-item')) {
      const author = clean(textContent(selectAll('h3', el)))
      const quote = clean(textContent(selectAll('.mains-comment', el)))
      if (quote) blocks.push({type:'quote',text: quote + (author ? ' — ' + author : '')})
    }
    return blocks
  }
  if (path === '/contact-us') {
    const intro = find('.con-bottom-inner > p').find(el => textContent(el).includes('DCS Attestation Services'))
    return intro ? walkContent([intro]) : []
  }
  if (path === '/about-us') return [
    ...walkContent(find('.about-tab-inner')),
    {type:'h2', text:'Our vision'},
    {type:'p', text:'We want students, professionals and businesses to know exactly how to prepare their documents for use abroad.'},
    {type:'h2', text:'Our mission'},
    {type:'p', text:'We help you identify the right authorities, understand costs and follow your documents from verification to handover.'},
  ]
  if (path.startsWith('/news-details/')) return walkContent(find('.single-blog-detail p'))
  if (path === '/news') return walkContent(find('.blog-con-two p'))
  if (path === '/attestation') return [
    {type:'h2',text:'Additional services available through DCS'},
    ...[...specials].map(text=>({type:'li',text})),
  ]
  const roots = find('.prac-det-inner, .team-detals-content')
  if (!roots.length) {
    for (const breadcrumb of find('.breadcrumb-part')) {
      for (let el = nextElementSibling(breadcrumb); el && el.name !== 'footer'; el = nextElementSibling(el)) {
        roots.push(...selectAll('.section-head', el))
      }
    }
  }
  const blocks = walkContent(roots)
  if (path.includes('company-formation')) {
    for (const item of blocks) {
      if (item.type === 'p' && (item.text.length < 54 || item.text.startsWith('We will help'))) item.type = 'li'
    }
  }
  if (path === '/apostille-attestation') {
    const at = blocks.findIndex(item=>item.text.includes('Countries listed'))
    if (at > 0) blocks.splice(at+1, 0, {type:'p',text:'This is a historical reference list. Confirm current coverage and any exceptions with the receiving authority before applying.'})
  }
  return blocks
}
