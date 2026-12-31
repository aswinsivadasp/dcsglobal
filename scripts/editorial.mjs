// Fix demonstrable template errors and keep legacy estimates clearly conditional.
function placeName(title) {
  const name = title.replace(/ Attestation$/, '')
  return ({
    'Saudi':'Saudi Arabia', 'The Netherlands':'the Netherlands','Netherlands':'the Netherlands',
    'USA':'the USA', 'UK':'the UK', 'Australian':'Australia','Cayman Islands':'the Cayman Islands',
    'Marshall Islands':'the Marshall Islands','British Virgin Islands':'the British Virgin Islands',
    'Jersey Islands':'Jersey', 'Philippines':'the Philippines','Czech Republic':'the Czech Republic',
    'Bosnia and Herzegovina (BiH)':'Bosnia and Herzegovina',
  })[name] || name
}
const companyText = [
  'DCS Attestation Services is an established company built on professionalism and a passion for what we do. We are international business service agents with solutions for all kinds of documentation.',
  'DCS Attestation Services provides professional document attestation services. We assist clients with attestation or embassy legalisation for their documents and certificates. Our work covers attestation, translation, labour and immigration, visa services, Canadian immigration and business setup.',
  'We believe in customer satisfaction and provide consistent, prompt and cost-effective service. We assist with certificate attestation formalities in India, the UK, the USA, Canada, Australia, Ireland, France and across the GCC.',
  'Our experienced team handles document attestation locally and internationally. Whether you need a certificate for employment, a visa or a business setup, we offer competitive quotes and a single point of contact throughout the process.',
]
const introductory = {
  'Our team is always ready to assist you. For free advice/quote or to attest your document quickly':'Our team is ready to assist you with free advice or a quote.',
  'just call : +91 96 45 45 55 03 or drop us an email to dcsattestation@gmail.com':'Call +91 96 45 45 55 03 or email dcsattestation@gmail.com.',
  'How much time does it take to attest from each type?':'How long can each step take?',
  '1 day, if you get your documents/affidavit notarized':'Notarisation of documents or affidavits may take one day.',
  'HRD puts its stamp on the very same day on all your documents.':'Same-day HRD may be possible in some cases. State and university verification can take longer.',
  'You will have to wait for 2 days to get your documents signed from the MEA.':'DCS has estimated two days for MEA processing. Confirm the timing for your document.',
  'In all, you have to wait for a fortnight to a month while getting all documents attested.':'DCS has estimated two weeks to one month for a complete route. Ask for a current estimate based on your document and destination.',
}
export function polish(page) {
  const { path, group, blocks } = page
  // Every section of the old Kazakhstan checklist directs applicants to India's visa portal.
  if (path.endsWith('/visa-stamping-by-kazakhstan-embassy') && blocks.some(b => b.text.includes('indianvisaonline.gov.in'))) {
    page.blocks = [
      {type:'h2', text:'Planning a trip to Kazakhstan'},
      {type:'p', text:'Tell DCS where you plan to apply, your travel dates and whether you’re visiting, studying or travelling for work. Check these questions with the Kazakh embassy or consulate before you apply.'},
      {type:'li', text:'Which application form and submission method should I use for my trip?'},
      {type:'li', text:'How long must my passport be valid, and what photograph format should I use?'},
      {type:'li', text:'Do I need to show proof of funds, a travel itinerary or a return ticket?'},
      {type:'li', text:'For a business or private visit, should my host provide an invitation or a reference number?'},
      {type:'li', text:'For study, what information should my university include in its admission letter?'},
    ]
    return
  }
  if (['/', '/about-us', '/contact-us'].includes(path)) {
    let i = 0
    for (const item of blocks) {
      if (item.type !== 'p') continue
      if (i < 4) item.text = companyText[i++]
      else if (introductory[item.text]) item.text = introductory[item.text]
      else if (item.text.startsWith('We believe in customer satisfaction,')) item.text = 'We offer consistent, prompt and cost-effective service, with a focus on customer satisfaction.'
      else if (item.text.startsWith('How you can check')) item.text = 'Attestation is a way to check the origin of a certificate or other document. An authorised office verifies the signature or seal so the document can be presented abroad. Some visa applications require attested certificates.'
    }
    for (const item of blocks) {
      if (introductory[item.text]) item.text = introductory[item.text]
      if (item.text.startsWith('The embassy of the foreign country')) item.text = 'For embassy counter-attestation, DCS has estimated four to five days or more. A work visa application may also call for an offer letter.'
    }
  }
  for (const item of blocks) {
    if (item.type === 'quote') continue
    item.text = item.text
      .replace(/;\s*(and)?$/i,'')
      .replace('Email:dcsattestation@gmail.com','Email dcsattestation@gmail.com')
      .replace('Chambar','Chamber').replace('We helps','We help').replace('asssit','assist')
      .replace('Sria Embassy','Syria Embassy').replace('Saud Arabia','Saudi Arabia')
      .replace('Kuwait?Kuwaiti ministry of interior)', 'Kuwait (Kuwaiti Ministry of Interior)')
      .replace('pages?Oman related)', 'pages (Oman related)')
      .replace(/\?([A-Z]{2,6})\?/g, ' ($1)').replace('Wakala"?Power of Attorney)', 'Wakala” (Power of Attorney)')
      .replace('Police Clearance Certificate PPC','Police Clearance Certificate (PCC)')
      .replace('We are the professional and certified expert team in India, Dubai, and Oman who provides a total solution in getting Police Clearance Certificate', 'The DCS team in India, Dubai and Oman can assist with obtaining a Police Clearance Certificate')
      .replace("An individual is eligible for PCC in UAE only if he or she is above 18 years and has lived or worked in Dubai for more than 6 months.", 'Ask which age and residence conditions apply to your emirate, especially if you worked or lived in Dubai for less than six months.')
      .replace(/If you're above 18 years and have ever visited Oman[^.]+\. You shall get your PCC[^.]+\. Oman's government[^.]+\./, 'Check age and residency conditions with the issuing authority. Ask whether you can apply from overseas without appearing in person.')
      .replace(/The above process and set of requirements are subjected to frequent changes\. Please contact us to help you guide you through the latest requirements?\.?/, 'Requirements change frequently. Contact DCS to confirm the current steps.')
      .replace('10?15 working days','10–15 working days').replace('NOC?No Objection Certificate)', 'NOC (No Objection Certificate)')
      .replace('with the boundaries', 'within the boundaries')
      .replace('orginal','original').replace('in every step of embassy attestation updates status.', 'at every step and provide status updates.')
      .replace('We provide complete UAE attestation services includes','Our UAE attestation services include')
      .replace('embassy attestation services in Kotakkal, Trivandrum, Kottayam, Delhi, and Dubai, Oman..We','embassy attestation services in Kotakkal, Trivandrum, Kottayam, Delhi, Dubai and Oman. We')
      .replace('You may require to submit or send additional documents as per single case requirements.', 'You may need additional documents depending on your case.')
      .replace('The papers requires for attestation of','Documents for attestation of')
      .replace('Documents for attestation of educational and documents by the Bahrain Embassy are', 'Supporting documents for Bahrain Embassy attestation')
      .replace('Embassy are', 'Embassy')
      .replace(/\.\.$/,'.')
      .replace('N.B', 'Please note').replace('DURATION','Duration')
      .replace('documetns','documents').replace('candiate','candidate').replace('Bollod','Blood')
      .replace('Megistrate','Magistrate').replace('Kolkatta','Kolkata')
      .replace('Special Secretary"of','Special Secretary" of').replace('Under Secretary" of','Under Secretary of')
      .replace('the the department','the department').replace('Govt.of','Govt. of')
      .replace('the state of Orissa','the state of Odisha')
      .replace('The state\'s joint Secretary is the signing authority of Tamil Nadu HRD.', 'Check the current signing authority before submission.')
      .replace(' with Urogulf staff','')
      .replace('For getting the certificates attestation it is mandatory that the candidate must be present in person.(Check).', 'Check who must be present in person before making a trip.')
      .replace('If the documents are issued from Mangalore & Mysore Region. Then the candidate must submit the color copy of passport copy is, along with Annexure 1 & 3, Challan, Blood relative ID Proof Copy and Photo.', 'For Mangalore and Mysore, check requirements for a colour passport copy, Annexures 1 and 3, challan, a relative’s ID copy and a photo.')
      .replace('30 TO 40', '30 to 40 (confirm the unit and current estimate with DCS)')
      .replace('NORKA camp offices at Kottayam and Thrissur (Friday and Saturday only)', 'NORKA camp offices at Kottayam and Thrissur (confirm the Friday and Saturday schedule before travelling)')
      .replace(/\(\s+/g,'(').replace(/\s+\)/g,')').replace(/,([A-Za-z])/g,', $1')
    if (item.text.startsWith('The authorities may change their rules and regulations')) {
      item.text = 'Authorities may change the process, supporting documents, charges and timing. They decide whether to accept, delay or reject a submission.'
    }
    if (['Documents Required:', 'Documents required:', 'Documents Required', 'Supporting Documents Required:', 'Duration:'].includes(item.text)) {
      item.type = 'h2'
      item.text = item.text.replace(/:$/,'')
    }
    if (path.endsWith('pro-services') && item.type === 'p' && item.text.length < 55) item.type = 'li'
    if (path.includes('qatar-embassy')) item.text = item.text.replace(/Kuwait Embassy/gi, 'Qatar Embassy')
    if (path.includes('libya-embassy')) item.text = item.text.replace(/Egypt Embassy/gi, 'Libya Embassy')
    if (path.endsWith('/visa-stamping-by-azerbaijan-embassy') && item.text.includes('foreign affairs, Afghanistan')) {
      item.text = 'Ask the Azerbaijani mission whether your business visit requires a recommendation letter or a reference number and who can provide it.'
    }
    if (path.endsWith('/visa-stamping-by-brazil-embassy')) {
      if (item.text.includes('index.jspand')) item.text = 'Check with the Brazilian consulate which application portal to use and whether to print the form and attach a photograph.'
      if (item.text.includes('Brazilian passport is a student')) item.text = 'If you are a student, ask whether to include proof of enrolment or a student ID.'
    }
    if (group === 'PCC' && /^(?:Police Clearance Certificate [A-Za-z ]+ may require|Some of the important documents|Documents required for applying)/.test(item.text)) {
      item.type = 'h2'
      item.text = 'Documents to check before applying'
    }
    if (group==='Embassy' && item.type==='p' && /^(?:Process ?\d|Documents for attestation of|The documents and fees? |(?:Non[- ]|Commercial |Educational )?Educational Documents:|Commercial Documents:)/i.test(item.text)) {
      item.type = 'h3'
      item.text = item.text.replace(/[:.,]$/,'')
    }
  }
  if (group === 'Visa') {
    for (let i = blocks.length-1; i > 0; i--) {
      const current = blocks[i], previous = blocks[i-1]
      if (/^(?:given below:|and have two|stating details|in Saudi Arabia|applicant, nature|commerce \(|must include|then by the|thereafter by|are required|required$|the applicant or an|Station duly|website https:|expenses clause|duly attested by MEA)/.test(current.text) && !previous.type.startsWith('h')) {
        previous.text += ' ' + current.text
        blocks.splice(i,1)
      }
    }
    if (path.endsWith('/visa-stamping-by-nigeria-embassy')) {
      // The business and work sections repeat unrelated tourist visa introductions.
      page.blocks = blocks.filter(b => !/^The documents and procedures required for a (Nigeria|Brazil) tourist visa are$/.test(b.text))
    }
  }
  if (['WES','ICAS','IQAS'].includes(group) && path.includes('-details/')) {
    const country = page.title.split(' in ').at(-1)
    for (const item of blocks) {
      if (country === 'the UK' && item.text.includes('requirements for Australia University')) {
        item.text = 'DCS can help you request records from a UK university for ' + group + '. Check which documents you can submit yourself and which the university should send directly.'
      }
      if (group==='ICAS') item.text = item.text
        .replace('sent directly to our office', 'sent directly to ICAS').replace('by our institution','by the institution')
        .replaceAll('Secunda?ri', 'Secundári').replaceAll('Certida?o','Certidão').replaceAll('De?cimo','Décimo')
        .replaceAll('Ni?vel','Nível').replaceAll('Educac?a?o','Educação').replaceAll('Diplo?me de Maturite?', 'Diplôme de Maturité')
        .replace('the ertificat','the Certificat').replace('Onderjwis', 'Onderwijs')
        .replace(/The above process and set of requirements are subjected to frequent chan$/, 'Requirements change frequently. Contact DCS to confirm the current steps.')
      if (group==='IQAS') item.text = item.text
        .replace('ICAS Australia University','IQAS Australia University')
        .replace('Documents needs to be submitted,','Documents for submission')
        .replaceAll('Diplo?me?', 'Diplôme').replaceAll('Diplo?me', 'Diplôme')
        .replaceAll('spe?cialisation', 'spécialisation').replaceAll('comple?mentaire','complémentaire')
        .replace('Licencie?', 'Licencié').replaceAll("d'e?tudes","d’études")
        .replace('studie?n', 'studiën').replace('supe?rieur', 'supérieur').replace('releve? de notes', 'relevé de notes)')
      if (/^Getting transcripts from /.test(item.text)) {
        item.text = 'Obtaining a transcript for ' + group + ' from a university in ' + country + ' can be difficult if you live abroad or far from campus. Applicants often face the following choices.'
      }
      if (item.text.startsWith('Scramble through')) item.text = 'Search websites and blogs for the college or university’s list of required documents.'
      if (item.text.startsWith('Look for people travelling')) item.text = 'Ask someone travelling to the university’s country to carry the documents.'
      if (item.text.startsWith('Hire people/strangers')) item.text = 'Pay an unfamiliar intermediary to make the request.'
      if (item.text.startsWith('The authorized person will')) item.text = 'Arrange repeated campus visits for the authorised person to queue, supply missing information and confirm the correct format.'
      if (item.text.startsWith('All of the above options')) item.text = 'These arrangements can be slow and can put personal records at risk. Always verify who is authorised to handle your documents.'
      if (item.text.startsWith('DCS Document Clearing services has')) item.text = 'DCS Document Clearing Services assists clients in the UAE, Kuwait, Oman, Saudi Arabia, Bahrain and India. We can help with attestation, legalisation, verification and transcript requests without your physical presence where the institution permits.'
      if (item.text.startsWith('We provide Verification / Transcript assistance')) {
        item.text = 'DCS assists with university verification and transcript requests for WES, ICAS and IQAS. For ' + group + ', ask the university in ' + country + ' about the accepted delivery method, including a sealed envelope if requested. Contact us for help with your institution’s current process.'
        if (country==='India') item.text += ' DCS also supports applicants with records from the UAE, Kuwait, Qatar, Oman, Saudi Arabia, Bahrain, the USA, the UK, Australia and Russia.'
      }
    }
  }
  if (path.includes('kerala-hrd')) {
    const dup = blocks.findLastIndex(item=>item.text === 'Supporting Document required')
    if (dup > blocks.findIndex(item=>item.text === 'Supporting Document required')) blocks.splice(dup,6)
  }
  if (path.includes('andhra-hyderabad')) {
    const idx = blocks.findIndex(item=>item.text === 'If the candidate is abroad,')
    if (idx !== -1) blocks.splice(idx,1)
  }
  if (group === 'Countries') {
    const place = placeName(page.title)
    const destinations = ['the UAE', 'Kuwait', 'Oman', 'Qatar', 'Saudi Arabia', 'Bahrain'].filter(dest=>dest !== place)
    for (const item of blocks) {
      if (item.text.startsWith('Documents / Certificates issued from this country')) {
        item.text = 'DCS helps with documents issued in ' + place + ' for use in ' + destinations.slice(0,-1).join(', ') + ' and ' + destinations.at(-1) + '. Common purposes include employment visas, family visas for a spouse, children or parents, and company formation.'
      }
      if (item.text.startsWith('The act of witnessing a certificate by authorized person')) {
        item.text = 'An authorised official checks the issuing department’s signature and seal. For a degree certificate, this can include verifying the issuing institution.'
      }
      if (item.text.startsWith('Certificate will be attested from the concerned Ministries')) {
        item.text = 'For use in the UAE, the process may involve the relevant department in ' + place + ', the UAE embassy or consulate and the UAE Ministry of Foreign Affairs. Other destinations can require a different route.'
      }
      if (item.text.startsWith('We can complete all the process without')) item.text = 'DCS can assist without the certificate holder attending in person where the authorities allow representation.'
    }
    if (path.endsWith('/netherland-attestation')) {
      blocks.unshift({type:'h2',text:'Dutch records for employment and family applications'}, {type:'p',text:'For a Dutch civil record such as a birth or marriage certificate, check whether the recipient wants a particular extract or translation. For a Dutch qualification, ask whether the employer also needs academic records from the awarding institution.'})
    }
  }
}
