import type { Bilingual, Slots } from '@/lib/types'

export type ProofId =
  | 'aadhaar'
  | 'bank'
  | 'income'
  | 'caste'
  | 'residence'
  | 'age'
  | 'land'
  | 'ration'
  | 'disability'
  | 'death'

export const PROOFS: Record<ProofId, Bilingual> = {
  aadhaar: { en: 'Aadhaar card', hi: 'आधार कार्ड' },
  bank: { en: 'Bank passbook', hi: 'बैंक पासबुक' },
  income: { en: 'Income certificate', hi: 'आय प्रमाण पत्र' },
  caste: { en: 'Caste certificate', hi: 'जाति प्रमाण पत्र' },
  residence: { en: 'Residence certificate', hi: 'निवास प्रमाण पत्र' },
  age: { en: 'Birth or age proof', hi: 'जन्म या उम्र का प्रमाण' },
  land: { en: 'Land record', hi: 'ज़मीन का रिकॉर्ड' },
  ration: { en: 'Ration card', hi: 'राशन कार्ड' },
  disability: { en: 'Disability certificate', hi: 'दिव्यांगता प्रमाण पत्र' },
  death: { en: "Husband's death certificate", hi: 'पति का मृत्यु प्रमाण पत्र' },
}

export const PROOF_IDS = Object.keys(PROOFS) as ProofId[]

export type Detail = 'age' | 'income' | 'category' | 'rural'

export const DETAIL_LABELS: Record<Detail, Bilingual> = {
  age: { en: 'your age', hi: 'अपनी उम्र' },
  income: { en: 'your yearly income', hi: 'अपनी सालाना आय' },
  category: { en: 'your category', hi: 'अपना वर्ग' },
  rural: { en: 'whether you live in a village', hi: 'आप गाँव में रहते हैं या नहीं' },
}

export type MatchStatus = 'eligible' | 'check' | 'no'

/** true = passes, false = fails, a Detail = cannot tell until the citizen says it. */
type Outcome = boolean | Detail

export interface Scheme {
  id: string
  name: Bilingual
  benefit: Bilingual
  who: Bilingual
  proofs: ProofId[]
  helpline?: string
  rules: (slots: Slots) => Outcome[]
}

// "Poor family" is decided by each state's own BPL list. This yearly-income figure is
// only an indicative stand-in so a match can be suggested; the department decides.
const POOR_FAMILY_INCOME = 150_000

const ageAtLeast = (slots: Slots, years: number): Outcome => (slots.age === undefined ? 'age' : slots.age >= years)
const ageBetween = (slots: Slots, from: number, to: number): Outcome =>
  slots.age === undefined ? 'age' : slots.age >= from && slots.age <= to
const incomeUpTo = (slots: Slots, limit: number): Outcome =>
  slots.income === undefined ? 'income' : slots.income <= limit
const livesInVillage = (slots: Slots): Outcome => (slots.rural === undefined ? 'rural' : slots.rural)

export const SCHEMES: Scheme[] = [
  {
    id: 'pm-kisan',
    name: { en: 'PM-KISAN', hi: 'पीएम-किसान सम्मान निधि' },
    benefit: { en: '₹6,000 a year, paid in three parts', hi: 'साल में ₹6,000, तीन किस्तों में' },
    who: { en: 'Farmer families who own farm land', hi: 'खेती की ज़मीन वाले किसान परिवार' },
    proofs: ['aadhaar', 'land', 'bank'],
    helpline: '155261',
    rules: (slots) => [slots.occupation === 'farmer'],
  },
  {
    id: 'old-age-pension',
    name: { en: 'Old Age Pension', hi: 'वृद्धावस्था पेंशन' },
    benefit: { en: 'Pension every month. The amount depends on your state.', hi: 'हर महीने पेंशन। रकम आपके राज्य के अनुसार।' },
    who: { en: 'Age 60 or more, from a poor (BPL) family', hi: 'उम्र 60 या ज़्यादा, गरीब (बीपीएल) परिवार' },
    proofs: ['aadhaar', 'age', 'income', 'residence', 'bank'],
    rules: (slots) => [ageAtLeast(slots, 60), incomeUpTo(slots, POOR_FAMILY_INCOME)],
  },
  {
    id: 'widow-pension',
    name: { en: 'Widow Pension', hi: 'विधवा पेंशन' },
    benefit: { en: 'Pension every month. The amount depends on your state.', hi: 'हर महीने पेंशन। रकम आपके राज्य के अनुसार।' },
    who: { en: 'Widows aged 40 or more, from a poor (BPL) family', hi: '40 या ज़्यादा उम्र की विधवा, गरीब (बीपीएल) परिवार' },
    proofs: ['aadhaar', 'death', 'income', 'bank'],
    rules: (slots) => [slots.widow === true, ageAtLeast(slots, 40)],
  },
  {
    id: 'disability-pension',
    name: { en: 'Disability Pension', hi: 'दिव्यांग पेंशन' },
    benefit: { en: 'Pension every month. The amount depends on your state.', hi: 'हर महीने पेंशन। रकम आपके राज्य के अनुसार।' },
    who: { en: 'Age 18 or more with a disability certificate', hi: 'उम्र 18 या ज़्यादा, दिव्यांगता प्रमाण पत्र के साथ' },
    proofs: ['aadhaar', 'disability', 'income', 'bank'],
    rules: (slots) => [slots.disability === true, ageAtLeast(slots, 18)],
  },
  {
    id: 'ayushman-70',
    name: { en: 'Ayushman Vay Vandana card', hi: 'आयुष्मान वय वंदना कार्ड' },
    benefit: { en: 'Hospital costs covered up to ₹5 lakh a year', hi: 'साल में ₹5 लाख तक अस्पताल का खर्च' },
    who: { en: 'Every citizen aged 70 or more', hi: '70 या ज़्यादा उम्र का हर नागरिक' },
    proofs: ['aadhaar'],
    helpline: '14555',
    rules: (slots) => [ageAtLeast(slots, 70)],
  },
  {
    id: 'pmay-g',
    name: { en: 'PM Awas Yojana (Gramin)', hi: 'पीएम आवास योजना (ग्रामीण)' },
    benefit: { en: 'Money to build a pucca house', hi: 'पक्का घर बनाने के लिए पैसा' },
    who: { en: 'Village families with no house or a kutcha house', hi: 'गाँव के परिवार जिनके पास घर नहीं या कच्चा घर है' },
    proofs: ['aadhaar', 'residence', 'income', 'bank'],
    rules: (slots) => [livesInVillage(slots), incomeUpTo(slots, POOR_FAMILY_INCOME)],
  },
  {
    id: 'svanidhi',
    name: { en: 'PM SVANidhi', hi: 'पीएम स्वनिधि' },
    benefit: { en: 'A small loan without guarantee for street vendors', hi: 'रेहड़ी-पटरी वालों को बिना गारंटी छोटा कर्ज़' },
    who: { en: 'Street vendors in towns and cities', hi: 'कस्बों और शहरों के रेहड़ी-पटरी वाले' },
    proofs: ['aadhaar', 'bank'],
    rules: (slots) => [slots.occupation === 'vendor'],
  },
  {
    id: 'vishwakarma',
    name: { en: 'PM Vishwakarma', hi: 'पीएम विश्वकर्मा' },
    benefit: { en: 'Tool kit help, training and a low-interest loan', hi: 'औज़ार के लिए मदद, प्रशिक्षण और कम ब्याज पर कर्ज़' },
    who: { en: 'Traditional artisans aged 18 or more', hi: '18 या ज़्यादा उम्र के पारंपरिक कारीगर' },
    proofs: ['aadhaar', 'ration', 'bank'],
    rules: (slots) => [slots.occupation === 'artisan', ageAtLeast(slots, 18)],
  },
  {
    id: 'ujjwala',
    name: { en: 'PM Ujjwala Yojana', hi: 'पीएम उज्ज्वला योजना' },
    benefit: { en: 'A free cooking gas connection', hi: 'मुफ़्त रसोई गैस कनेक्शन' },
    who: { en: 'Women aged 18 or more from poor homes with no gas connection', hi: 'गरीब घरों की 18 या ज़्यादा उम्र की महिलाएँ जिनके पास गैस कनेक्शन नहीं' },
    proofs: ['aadhaar', 'ration', 'bank'],
    rules: (slots) => [slots.gender === 'female', ageAtLeast(slots, 18), incomeUpTo(slots, POOR_FAMILY_INCOME)],
  },
  {
    id: 'job-card',
    name: { en: 'Rural job card', hi: 'ग्रामीण रोज़गार जॉब कार्ड' },
    benefit: { en: 'Guaranteed days of paid work each year near your village', hi: 'हर साल गाँव के पास तय दिनों का मज़दूरी वाला काम' },
    who: { en: 'Adults living in a village who want manual work', hi: 'गाँव में रहने वाले वयस्क जो मेहनत का काम चाहते हैं' },
    proofs: ['aadhaar', 'residence', 'bank'],
    rules: (slots) => [livesInVillage(slots), ageAtLeast(slots, 18)],
  },
  {
    id: 'scholarship',
    name: { en: 'Post-Matric Scholarship', hi: 'पोस्ट-मैट्रिक छात्रवृत्ति' },
    benefit: { en: 'Fees and an allowance for study after class 10', hi: 'दसवीं के बाद की पढ़ाई के लिए फ़ीस और भत्ता' },
    who: { en: 'SC, ST or OBC students from families with low income', hi: 'कम आय वाले परिवारों के एससी, एसटी या ओबीसी छात्र' },
    proofs: ['aadhaar', 'caste', 'income', 'bank'],
    rules: (slots) => [
      slots.occupation === 'student',
      slots.category === undefined ? 'category' : ['SC', 'ST', 'OBC'].includes(slots.category),
      incomeUpTo(slots, 250_000),
    ],
  },
  {
    id: 'e-shram',
    name: { en: 'e-Shram card', hi: 'ई-श्रम कार्ड' },
    benefit: { en: 'A worker identity card with accident insurance cover', hi: 'दुर्घटना बीमा के साथ मज़दूर पहचान कार्ड' },
    who: { en: 'Unorganised workers aged 16 to 59', hi: '16 से 59 साल के असंगठित मज़दूर' },
    proofs: ['aadhaar', 'bank'],
    helpline: '14434',
    rules: (slots) => [
      slots.occupation === 'labourer' || slots.occupation === 'vendor' || slots.occupation === 'artisan',
      ageBetween(slots, 16, 59),
    ],
  },
]

export interface SchemeMatch {
  scheme: Scheme
  status: MatchStatus
  missing: Detail[]
}

export function matchSchemes(slots: Slots): SchemeMatch[] {
  const order: Record<MatchStatus, number> = { eligible: 0, check: 1, no: 2 }
  return SCHEMES.map((scheme) => {
    const outcomes = scheme.rules(slots)
    const missing = outcomes.filter((outcome): outcome is Detail => typeof outcome === 'string')
    const status: MatchStatus = outcomes.includes(false) ? 'no' : missing.length ? 'check' : 'eligible'
    return { scheme, status, missing: status === 'check' ? missing : [] }
  }).sort((a, b) => order[a.status] - order[b.status])
}

export function hasProfile(slots: Slots) {
  return (
    slots.age !== undefined ||
    slots.income !== undefined ||
    slots.category !== undefined ||
    slots.occupation !== undefined ||
    slots.gender !== undefined ||
    slots.widow === true ||
    slots.disability === true ||
    slots.rural === true
  )
}

export function listEn(items: string[]) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function listHi(items: string[]) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} और ${items[items.length - 1]}`
}

export function missingProofs(matches: SchemeMatch[], have: ProofId[]): ProofId[] {
  const needed = new Set<ProofId>()
  for (const match of matches) {
    if (match.status !== 'eligible') continue
    for (const proof of match.scheme.proofs) if (!have.includes(proof)) needed.add(proof)
  }
  return [...needed]
}

export function schemeSummary(slots: Slots, have: ProofId[]): { message: Bilingual; ask: boolean } {
  const matches = matchSchemes(slots)
  const eligible = matches.filter((match) => match.status === 'eligible')
  const details = [...new Set(matches.flatMap((match) => match.missing))]

  if (!eligible.length) {
    if (!details.length) {
      return {
        ask: false,
        message: {
          en: 'From what you told me, I found no matching scheme yet. Tell me more, such as your work or whether you live in a village.',
          hi: 'आपकी बताई जानकारी से अभी कोई योजना नहीं मिली। थोड़ा और बताइए, जैसे आपका काम या आप गाँव में रहते हैं या नहीं।',
        },
      }
    }
    return {
      ask: true,
      message: {
        en: `To check schemes for you, tell me ${listEn(details.map((detail) => DETAIL_LABELS[detail].en))}.`,
        hi: `आपके लिए योजनाएँ जाँचने को ${listHi(details.map((detail) => DETAIL_LABELS[detail].hi))} बताइए।`,
      },
    }
  }

  const named = eligible.slice(0, 3)
  const missing = missingProofs(matches, have)
  const en = [`You may get ${eligible.length} ${eligible.length === 1 ? 'scheme' : 'schemes'}: ${listEn(named.map((match) => match.scheme.name.en))}.`]
  const hi = [`आपको ${eligible.length} ${eligible.length === 1 ? 'योजना' : 'योजनाएँ'} मिल सकती ${eligible.length === 1 ? 'है' : 'हैं'}: ${listHi(named.map((match) => match.scheme.name.hi))}।`]
  if (missing.length) {
    en.push(`Papers you still need: ${listEn(missing.map((proof) => PROOFS[proof].en))}.`)
    hi.push(`ये कागज़ अभी चाहिए: ${listHi(missing.map((proof) => PROOFS[proof].hi))}।`)
  } else {
    en.push('You have all the papers needed.')
    hi.push('आपके पास सभी ज़रूरी कागज़ हैं।')
  }
  en.push('The department makes the final decision.')
  hi.push('अंतिम फ़ैसला विभाग करता है।')
  return { ask: false, message: { en: en.join(' '), hi: hi.join(' ') } }
}
