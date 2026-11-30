import { listEn, listHi, PROOFS, type ProofId } from '@/lib/data/schemes'
import type { Bilingual } from '@/lib/types'

export interface Work {
  /** Matches the purpose names produced by the understanding engine. */
  id: string
  title: Bilingual
  office: Bilingual
  counter: string
  proofs: ProofId[]
  fee: number
}

const ME_SEVA: Bilingual = { en: 'Me Seva centre', hi: 'मी सेवा केंद्र' }
const MUNICIPAL: Bilingual = { en: 'Municipal office', hi: 'नगरपालिका दफ़्तर' }
const TAHSIL: Bilingual = { en: 'Tahsildar office', hi: 'तहसील दफ़्तर' }
const SUPPLIES: Bilingual = { en: 'Civil supplies office', hi: 'नागरिक आपूर्ति दफ़्तर' }

export const WORKS: Work[] = [
  { id: 'Income certificate', title: { en: 'Income certificate', hi: 'आय प्रमाण पत्र' }, office: ME_SEVA, counter: '2', proofs: ['aadhaar', 'ration', 'residence'], fee: 45 },
  { id: 'Caste certificate', title: { en: 'Caste certificate', hi: 'जाति प्रमाण पत्र' }, office: ME_SEVA, counter: '2', proofs: ['aadhaar', 'ration', 'residence'], fee: 45 },
  { id: 'Residence certificate', title: { en: 'Residence certificate', hi: 'निवास प्रमाण पत्र' }, office: ME_SEVA, counter: '3', proofs: ['aadhaar', 'ration'], fee: 45 },
  { id: 'Birth certificate', title: { en: 'Birth certificate', hi: 'जन्म प्रमाण पत्र' }, office: MUNICIPAL, counter: '4', proofs: ['aadhaar'], fee: 20 },
  { id: 'Death certificate', title: { en: 'Death certificate', hi: 'मृत्यु प्रमाण पत्र' }, office: MUNICIPAL, counter: '4', proofs: ['aadhaar'], fee: 20 },
  { id: 'Ration card', title: { en: 'Ration card', hi: 'राशन कार्ड' }, office: SUPPLIES, counter: '5', proofs: ['aadhaar', 'residence', 'income'], fee: 0 },
  { id: 'Pension application', title: { en: 'Pension application', hi: 'पेंशन आवेदन' }, office: TAHSIL, counter: '1', proofs: ['aadhaar', 'age', 'income', 'bank'], fee: 0 },
  { id: 'Land record', title: { en: 'Land record', hi: 'ज़मीन का रिकॉर्ड' }, office: TAHSIL, counter: '6', proofs: ['aadhaar', 'land'], fee: 35 },
]

export function workById(id: string | undefined): Work | undefined {
  return id ? WORKS.find((work) => work.id === id) : undefined
}

export interface Token {
  number: string
  name: string
  work: string
  ahead: number
  issuedAt: number
}

const MINUTES_PER_PERSON = 4

export const waitMinutes = (token: Token) => 5 + token.ahead * MINUTES_PER_PERSON

export function newToken(name: string, work: Work): Token {
  const letter = String.fromCharCode(65 + WORKS.indexOf(work))
  const serial = String(Math.floor(Math.random() * 90) + 10).padStart(3, '0')
  return { number: `${letter}-${serial}`, name, work: work.id, ahead: 2 + Math.floor(Math.random() * 6), issuedAt: Date.now() }
}

export function intakeSpeech(name: string, work: Work): Bilingual {
  return {
    en: `Your form is filled. Name: ${name}. Work: ${work.title.en}. Office: ${work.office.en}. Shall I give you a token?`,
    hi: `आपका फ़ॉर्म भर गया है। नाम: ${name}। काम: ${work.title.hi}। दफ़्तर: ${work.office.hi}। क्या मैं टोकन दे दूँ?`,
  }
}

export function tokenSpeech(token: Token): Bilingual {
  const work = workById(token.work)!
  const spoken = token.number.replace('-', ' ')
  return {
    en: `Your token number is ${spoken}. Go to counter ${work.counter} at the ${work.office.en}. About ${waitMinutes(token)} minutes of waiting. Carry ${listEn(work.proofs.map((proof) => PROOFS[proof].en))}.`,
    hi: `आपका टोकन नंबर ${spoken} है। ${work.office.hi} के काउंटर ${work.counter} पर जाइए। लगभग ${waitMinutes(token)} मिनट इंतज़ार है। साथ लाइए: ${listHi(work.proofs.map((proof) => PROOFS[proof].hi))}।`,
  }
}
