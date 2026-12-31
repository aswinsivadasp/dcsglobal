// These pages originally contained only a title and a contact form.
// Prompts help the applicant describe their documents without collecting identifiers.
const certificatePrompts = {
  'b-e': ['Which university awarded your Bachelor of Engineering degree, and where is it based?', 'Does the employer want your degree alone or a record of your engineering specialisation as well?'],
  'b-tech': ['Does your B.Tech certificate show the name of a university or an autonomous institute?', 'Is the request for the final degree, a provisional certificate or semester results?'],
  'bsc': ['Which university issued your Bachelor of Science certificate?', 'Does the receiving institution need the subject or specialisation shown on a separate mark list?'],
  'ba': ['What is the exact subject and title on your Bachelor of Arts award?', 'Is a transcript or a degree certificate named in the request?'],
  'b-com': ['Who awarded your Bachelor of Commerce qualification?', 'Check whether a consolidated mark sheet or individual year results are requested alongside the degree.'],
  '10th': ['Which board issued your Class 10 certificate, and in which year?', 'Does the request specify a school leaving certificate, a pass certificate or a mark sheet?'],
  '12th': ['Which education board issued your Class 12 record?', 'Check whether your admission office wants the final pass certificate, the marks statement or both.'],
  'bba': ['Note the official name of the university that conferred your BBA.', 'Check whether the recipient also wants proof of your course duration or specialisation.'],
  'b-ed': ['Does your qualification say Bachelor of Education or name another teaching award?', 'Check whether the recipient needs evidence of teaching practice separately from the degree.'],
  'bds': ['Which university conferred your Bachelor of Dental Surgery degree?', 'Does the request refer to the degree, a dental council registration or an internship record?'],
  'c-a': ['Which professional accountancy body issued your certificate?', 'Clarify whether the recipient needs proof of qualification, membership or a certificate of practice.'],
  'hse': ['Identify the higher secondary board, state and examination year.', 'Does your receiving institution list the HSE certificate and the statement of marks separately?'],
  'm-com': ['Which university conferred your Master of Commerce award?', 'Check whether a request for prior academic records includes the undergraduate degree.'],
  'mba': ['Check the exact wording of the award, such as MBA or a postgraduate diploma.', 'Is the university, management institute or another body named as the issuer?'],
  'm-ed': ['Note the awarding university and the year your Master of Education was conferred.', 'Does the receiving authority also request your initial teaching qualification?'],
  'company-document': ['Identify the record, such as a certificate of incorporation, licence or company agreement.', 'Where was the company registered, and which authority or business will receive the document?'],
  'board-of-resolution': ['Which company issued the resolution, and where is it registered?', 'Ask whether the receiving body needs the signed resolution or a certified extract of the minutes.'],
  'power-of-atterney': ['Where will the power of attorney be signed, and where will it be used?', 'Check the receiving authority’s instructions about signatures, witnesses and the language of the document before signing.'],
  'experience': ['Note the issuing employer, country and employment period shown on your experience certificate.', 'Is the recipient asking for a statement of service, a job description or an employment reference?'],
  'police-clearence': ['Have you already received a police clearance certificate, or do you need to apply for one first?', 'Check the issuing jurisdiction and the maximum document age accepted by the receiving authority.'],
  'bonafied': ['Is your bonafide certificate from a school, university or employer?', 'Check whether the recipient requests evidence of current enrolment, attendance or employment.'],
  'internship': ['Identify the hospital, company or training provider that certified your internship.', 'Confirm whether the request covers completion only or also mentions dates, rotations or hours.'],
  'memorandum-of-asociation': ['Where was the company incorporated?', 'Ask whether the recipient needs the original memorandum or the latest version with amendments.'],
  'distance-education': ['Note the awarding university and programme name alongside the study centre.', 'Check whether the recipient wants a separate letter confirming the mode of study.'],
  'death': ['Identify the civil registry that issued the death certificate.', 'Ask whether the receiving authority needs a registry extract, a certified copy or the original record.'],
  'divorce': ['Does the request specify a court decree, a divorce certificate or a registry extract?', 'Note the issuing court or authority and where the record will be used.'],
  'chamber-of-commerce': ['Which chamber covers the business that issued the record?', 'Identify the commercial document, such as an invoice, agreement or certificate of origin.'],
  'bsc-nursing': ['Which university awarded the BSc Nursing degree?', 'Check whether your nursing registration and clinical records have separate verification instructions.'],
  'msc-nursing': ['Note the awarding university and any nursing specialisation on the MSc certificate.', 'Does the receiving body also request undergraduate nursing records or professional registration?'],
  'phd': ['Which university conferred the doctorate?', 'Check whether the request specifies the final doctoral certificate, a completion letter or a record of the research field.'],
  'mbbs': ['Note the medical university named on your MBBS degree.', 'Check whether the request also covers an internship certificate, medical registration or a good standing certificate.'],
  'md': ['Confirm the full title of the MD award exactly as it appears on the certificate.', 'Does the recipient need a separate record of specialist training or registration?'],
  'me': ['Note the university that issued the Master of Engineering certificate.', 'Check whether the receiving institution requires separate evidence of the engineering discipline.'],
  'ms': ['What does MS stand for on your certificate, and which institution issued it?', 'Check whether the request concerns an academic award, clinical qualification or separate professional record.'],
  'diploma-in-nursing': ['Identify the board, council or institution named on the nursing diploma.', 'Does the receiving authority also need a nursing registration certificate or training transcript?'],
  'tc': ['Which school or college issued the transfer certificate?', 'Check whether the receiving school also requests the last report card or a separate school leaving record.'],
  'marriage': ['Which registrar or other authority issued your marriage certificate, and where?', 'Check the spelling of both names against the records you will use for the application.'],
  'birth': ['Note the country and registry where the birth was recorded.', 'Does the recipient require a specific format, such as a full certificate listing parents’ names?'],
  'mark-list': ['Are your results on one consolidated mark list or separate semester sheets?', 'Check whether the receiving institution also asks for a transcript sent by the awarding body.'],
  'migration': ['Which school board or university issued your migration certificate?', 'Check whether the new institution is requesting a migration certificate, a transfer certificate or both.'],
  'medical': ['Which clinic, hospital or medical authority issued your certificate?', 'Ask the receiving organisation about accepted formats and how recently the certificate must have been issued.'],
}
export function preparation(page) {
  const slug = page.path.split('/')[2]?.replace(/(?:-certificate)?-attestation$/, '')
  const prompts = page.group === 'Certificates' && certificatePrompts[slug]
  if (!prompts) return []
  return [{type: 'h2', text: 'Before you request a quote'}, ...prompts.map(text => ({type:'li', text}))]
}
