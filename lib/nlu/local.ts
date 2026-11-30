import { LANGUAGES, languageById } from '@/lib/languages'
import { isSectionId, sectionById } from '@/lib/sections'
import type { Bilingual, Category, CriticalDetail, Intent, SectionId, Slots } from '@/lib/types'

// Rule-based understanding used when no language model is reachable, and as a
// cross-check on numbers and names when one is.

export interface Draft {
  intent: Intent
  name?: string
  languageId: string
  languageChanged: boolean
  detectedLanguages: string[]
  slots: Slots
  confidence: number
}

export interface Context {
  languageId: string
  section: SectionId | 'home'
  name?: string
}

const nfc = (value: string) => value.normalize('NFC')
const rx = (pattern: string, flags = '') => new RegExp(nfc(pattern), flags)

function normalise(text: string) {
  return nfc(text)
    .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966))
    .replace(/\s+/g, ' ')
    .trim()
}

function has(text: string, keyword: string) {
  const needle = nfc(keyword)
  if (/^[a-z0-9 ]+$/.test(needle)) return new RegExp(`(^|[^a-z])${needle}`).test(text)
  return text.includes(needle)
}

const KEYWORDS: Record<SectionId, { strong: string[]; weak: string[] }> = {
  scam: {
    strong: ['scam', 'fraud', 'otp', 'kyc', 'lottery', 'dhokha', 'thagi', 'fake call', 'digital arrest', 'धोखा', 'ठगी', 'ओटीपी', 'फ्रॉड', 'लॉटरी', 'মোসা', 'மோசடி', 'మోసం'],
    weak: ['suspicious', 'call aaya', 'link bheja', 'unknown number', 'कॉल आया'],
  },
  legal: {
    strong: ['lawsuit', 'court case', 'case kar', 'case file', 'file a case', 'lawyer', 'advocate', 'vakil', 'legal', 'mukadma', 'sue', 'मुकदमा', 'वकील', 'कानूनी', 'केस'],
    weak: ['case', 'notice', 'adalat', 'अदालत', 'fir'],
  },
  ration: {
    strong: ['ration', 'rashan', 'fair price', 'pds', 'राशन', 'রেশন', 'ரேஷன்', 'రేషన్', 'ಪಡಿತರ', 'റേഷൻ'],
    weak: ['chawal', 'gehu', 'shikayat', 'complaint', 'kam mila', 'शिकायत', 'चावल', 'गेहूँ'],
  },
  pension: {
    strong: ['pension', 'passbook', 'पेंशन', 'পেনশন', 'பென்ஷன்', 'పెన్షన్', 'ಪಿಂಚಣಿ', 'പെൻഷൻ'],
    weak: ['bill', 'bank balance', 'paisa aaya', 'kharcha', 'बिल', 'खर्च'],
  },
  schemes: {
    strong: ['scheme', 'yojana', 'yojna', 'eligib', 'subsidy', 'patrata', 'योजना', 'पात्र', 'सब्सिडी', 'প্রকল্প', 'திட்ட', 'పథక', 'ಯೋಜನೆ', 'പദ്ധതി'],
    weak: ['benefit', 'labh', 'लाभ', 'sarkari madad'],
  },
  renewals: {
    strong: ['aadhaar', 'aadhar', 'adhar', 'pan card', 'pancard', 'renew', 'expir', 'navinikaran', 'residence card', 'आधार', 'पैन', 'नवीनीकरण', 'ஆதார்', 'ఆధార్', 'আধার'],
    weak: ['update', 'correction', 'alert', 'notice board', 'अपडेट', 'सुधार'],
  },
  tokens: {
    strong: ['token', 'queue', 'appointment', 'registration', 'form bhar', 'fill form', 'टोकन', 'कतार', 'पंजीकरण', 'টোকেন', 'டோக்கன்', 'టోకెన్'],
    weak: ['counter', 'number lagao', 'line me', 'फ़ॉर्म', 'फॉर्म'],
  },
  wallet: {
    strong: ['wallet', 'card dikha', 'show card', 'show my card', 'my cards', 'digital card', 'कार्ड दिखा', 'बटुआ', 'वॉलेट'],
    weak: ['dikhao', 'दिखाओ', 'mask'],
  },
  map: {
    strong: ['map', 'nearby', 'nearest', 'near me', 'nazdeek', 'nazdik', 'me seva', 'mee seva', 'meseva', 'police station', 'naksha', 'नक्शा', 'नज़दीक', 'नजदीक', 'थाना'],
    weak: ['office', 'kahan hai', 'where is', 'fees', 'कहाँ है', 'कहां है', 'शुल्क'],
  },
  community: {
    strong: ['community', 'post karo', 'post kar', 'protest', 'andolan', 'samuday', 'समुदाय', 'आंदोलन', 'पोस्ट कर'],
    weak: ['vote', 'video', 'feed', 'padosi', 'वीडियो'],
  },
  english: {
    strong: ['english seekh', 'learn english', 'english me', 'english mein', 'in english', 'angrezi', 'अंग्रेज़ी', 'अंग्रेजी', 'इंग्लिश'],
    weak: ['translate', 'kaise bolte'],
  },
}

const PRIORITY = Object.keys(KEYWORDS) as SectionId[]

const OUT_OF_SCOPE = rx(
  'diagnos|what disease|which medicine|medicine for|dawa bata|kaun si dawa|treatment for|कौन सी दवा|इलाज बता|बीमारी बता|exam answer|solve (my )?(homework|exam)|question paper|gst return|balance sheet|tally entry|\\berp\\b|bypass|without otp|bina otp|skip biometric|fake (certificate|document)|नकली (प्रमाण|दस्तावेज़)',
)

const FREE_SPEECH: SectionId[] = ['legal', 'scam', 'english', 'community']

const STATES: [string, string][] = [
  ['andhra pradesh|आंध्र प्रदेश', 'Andhra Pradesh'],
  ['arunachal', 'Arunachal Pradesh'],
  ['assam|असम', 'Assam'],
  ['bihar|बिहार', 'Bihar'],
  ['chhattisgarh|छत्तीसगढ़', 'Chhattisgarh'],
  ['goa|गोवा', 'Goa'],
  ['gujarat|गुजरात', 'Gujarat'],
  ['haryana|हरियाणा', 'Haryana'],
  ['himachal|हिमाचल', 'Himachal Pradesh'],
  ['jharkhand|झारखंड', 'Jharkhand'],
  ['karnataka|कर्नाटक', 'Karnataka'],
  ['kerala|केरल', 'Kerala'],
  ['madhya pradesh|मध्य प्रदेश|\\bmp\\b', 'Madhya Pradesh'],
  ['maharashtra|महाराष्ट्र', 'Maharashtra'],
  ['manipur|मणिपुर', 'Manipur'],
  ['meghalaya', 'Meghalaya'],
  ['mizoram', 'Mizoram'],
  ['nagaland', 'Nagaland'],
  ['odisha|orissa|ओडिशा', 'Odisha'],
  ['punjab|पंजाब', 'Punjab'],
  ['rajasthan|राजस्थान', 'Rajasthan'],
  ['sikkim', 'Sikkim'],
  ['tamil ?nadu|तमिलनाडु', 'Tamil Nadu'],
  ['telangana|तेलंगाना', 'Telangana'],
  ['tripura', 'Tripura'],
  ['uttar pradesh|उत्तर प्रदेश|\\bup\\b', 'Uttar Pradesh'],
  ['uttarakhand|उत्तराखंड', 'Uttarakhand'],
  ['west bengal|bengal|पश्चिम बंगाल', 'West Bengal'],
  ['delhi|दिल्ली', 'Delhi'],
  ['jammu|kashmir|कश्मीर', 'Jammu and Kashmir'],
  ['ladakh', 'Ladakh'],
]

const PURPOSES: [string, string][] = [
  ['income certificate|aay praman|आय प्रमाण', 'Income certificate'],
  ['caste certificate|jati praman|जाति प्रमाण', 'Caste certificate'],
  ['birth certificate|janam praman|जन्म प्रमाण', 'Birth certificate'],
  ['death certificate|mrityu praman|मृत्यु प्रमाण', 'Death certificate'],
  ['residence|niwas|domicile|निवास', 'Residence certificate'],
  ['ration card|राशन कार्ड', 'Ration card'],
  ['pension|पेंशन', 'Pension application'],
  ['land|zameen|jameen|khata|pahani|ज़मीन|जमीन', 'Land record'],
]

const MONTHS: [string, string][] = [
  ['is mahine|this month|इस महीने', 'current'],
  ['pichle mahine|last month|पिछले महीने', 'previous'],
  ['january|जनवरी', 'January'],
  ['february|फरवरी|फ़रवरी', 'February'],
  ['march|मार्च', 'March'],
  ['april|अप्रैल', 'April'],
  ['\\bmay\\b|मई', 'May'],
  ['june|जून', 'June'],
  ['july|जुलाई', 'July'],
  ['august|अगस्त', 'August'],
  ['september|सितंबर', 'September'],
  ['october|अक्टूबर', 'October'],
  ['november|नवंबर', 'November'],
  ['december|दिसंबर', 'December'],
]

const UNIT = '(lakh|lac|लाख|hazaar|hazar|hajar|हज़ार|हजार|thousand|k)(?![a-z])'

function firstMatch(text: string, table: [string, string][]) {
  return table.find(([pattern]) => rx(pattern).test(text))?.[1]
}

function amount(raw: string, unit: string | undefined) {
  const value = Number(raw.replace(/,/g, ''))
  if (!Number.isFinite(value)) return undefined
  if (!unit) return value
  return /lakh|lac|लाख/.test(unit) ? value * 100000 : value * 1000
}

function extractSlots(text: string): Slots {
  const slots: Slots = {}

  const age =
    text.match(rx('(?:age|umar|umra|उम्र|आयु)[^\\d]{0,8}(\\d{1,3})')) ??
    text.match(rx('(\\d{1,3})\\s*(?:saal|sal(?![a-z])|years?|yrs?|वर्षे|वर्ष|साल|বছর|வயது|ఏళ్ల|ఏళ్ళ|ವರ್ಷ|വയസ്സ്)'))
  if (age) {
    const value = Number(age[1])
    if (value >= 10 && value <= 120) slots.age = value
  }

  const income =
    text.match(rx(`(?:income|aay|amdani|aamdani|kamai|salary|आय|आमदनी|कमाई)[^\\d]{0,24}([\\d,.]+)\\s*${UNIT}?`)) ??
    text.match(rx(`(?:₹|rs\\.?|rupaye|rupees|रुपये|रुपए)\\s*([\\d,.]+)\\s*${UNIT}?`)) ??
    text.match(rx(`([\\d,.]+)\\s*${UNIT}`))
  if (income) {
    const value = amount(income[1], income[2])
    if (value && value >= 100) slots.income = value
  }

  const members = text.match(rx('(\\d{1,2})\\s*(?:members?|log(?![a-z])|लोग|sadasya|सदस्य|people|persons?)'))
  if (members) slots.members = Number(members[1])

  const state = firstMatch(text, STATES)
  if (state) slots.state = state

  const category = text.match(/\b(sc|st|obc|ews)\b/)
  if (category) slots.category = category[1].toUpperCase() as Category
  else if (rx('अनुसूचित जाति|anusuchit jati').test(text)) slots.category = 'SC'
  else if (rx('अनुसूचित जनजाति|adivasi|आदिवासी').test(text)) slots.category = 'ST'
  else if (rx('पिछड़ा|pichhda').test(text)) slots.category = 'OBC'
  else if (rx('general|सामान्य').test(text)) slots.category = 'General'

  if (rx('widow|vidhwa|विधवा').test(text)) {
    slots.widow = true
    slots.gender = 'female'
  } else if (rx('mahila|woman|female|aurat|महिला|औरत').test(text)) slots.gender = 'female'

  if (rx('farmer|kisan|किसान|kheti|खेती').test(text)) slots.occupation = 'farmer'
  else if (rx('street vendor|vendor|thela|rehdi|ठेला|रेहड़ी').test(text)) slots.occupation = 'vendor'
  else if (rx('artisan|karigar|carpenter|badhai|kumhar|darzi|tailor|weaver|bunkar|कारीगर|बढ़ई|कुम्हार|दर्ज़ी|बुनकर').test(text)) slots.occupation = 'artisan'
  else if (rx('labou?r|mazdoor|majdoor|मज़दूर|मजदूर').test(text)) slots.occupation = 'labourer'
  else if (rx('student|chhatra|छात्र').test(text)) slots.occupation = 'student'

  if (rx('divyang|viklang|disab|handicap|दिव्यांग|विकलांग').test(text)) slots.disability = true
  if (rx('gaon|gaanv|village|rural|गाँव|गांव').test(text)) slots.rural = true

  if (rx('\\baay\\b card|antyodaya|अंत्योदय').test(text)) slots.cardType = 'AAY'
  else if (rx('\\bphh\\b|priority household|\\bbpl\\b').test(text)) slots.cardType = 'PHH'

  const purpose = firstMatch(text, PURPOSES)
  if (purpose) slots.purpose = purpose

  if (rx('aadhaar|aadhar|adhar|आधार').test(text)) slots.document = 'aadhaar'
  else if (rx('pan card|pancard|पैन').test(text)) slots.document = 'pan'
  else if (rx('residence|niwas|domicile|निवास').test(text)) slots.document = 'residence'

  if (rx('me ?seva|mee ?seva|\\bcsc\\b').test(text)) slots.placeType = 'meseva'
  else if (rx('aadhaar (seva )?(kendra|centre|center)').test(text)) slots.placeType = 'aadhaar'
  else if (rx('police|thana|थाना|पुलिस').test(text)) slots.placeType = 'police'
  else if (rx('lawyer|vakil|advocate|वकील').test(text)) slots.placeType = 'lawyer'
  else if (rx('court|adalat|kachahri|अदालत|कचहरी').test(text)) slots.placeType = 'court'
  else if (rx('office|tehsil|tahsil|collector|\\bmro\\b|दफ़्तर|दफ्तर|तहसील').test(text)) slots.placeType = 'office'

  const month = firstMatch(text, MONTHS)
  if (month) slots.month = month

  return slots
}

const NAME_LEADS = [
  'my name is', 'name is', 'mera naam', 'mera nam', 'mero naam', 'hamar naam', 'maza nav',
  'मेरा नाम', 'हमार नाम', 'माझे नाव', 'माझं नाव', 'আমার নাম', 'মোৰ নাম', 'என் பெயர்', 'నా పేరు',
  'મારું નામ', 'ನನ್ನ ಹೆಸರು', 'എന്റെ പേര്', 'ਮੇਰਾ ਨਾਮ', 'ମୋ ନାମ', 'میرا نام',
]
const NAME_PATTERN = rx(`(?:${NAME_LEADS.join('|')})\\s+([\\p{L}\\p{M}]{2,})`, 'iu')
const NAME_STOP = new Set(['hai', 'is', 'he', 'h', 'hain', 'the', 'and', 'aur'])

function extractName(original: string) {
  const match = nfc(original).match(NAME_PATTERN)
  if (!match || NAME_STOP.has(match[1].toLowerCase())) return undefined
  const name = match[1]
  return /^[a-z]/i.test(name) ? name[0].toUpperCase() + name.slice(1).toLowerCase() : name
}

const SCRIPTS: [RegExp, string][] = [
  [/[\u0900-\u097F]/g, 'hi'],
  [/[\u0980-\u09FF]/g, 'bn'],
  [/[\u0A00-\u0A7F]/g, 'pa'],
  [/[\u0A80-\u0AFF]/g, 'gu'],
  [/[\u0B00-\u0B7F]/g, 'or'],
  [/[\u0B80-\u0BFF]/g, 'ta'],
  [/[\u0C00-\u0C7F]/g, 'te'],
  [/[\u0C80-\u0CFF]/g, 'kn'],
  [/[\u0D00-\u0D7F]/g, 'ml'],
  [/[\u0600-\u06FF]/g, 'ur'],
  [/[\u1C50-\u1C7F]/g, 'sat'],
  [/[\uABC0-\uABFF]/g, 'mni'],
]

const HINGLISH = /\b(hai|hain|mera|meri|mujhe|chahiye|kya|nahi|nahin|karna|karni|kaise|kahan|aaya|aayi|mein|hoon|ke liye|ko|se|ka|ki)\b/g

function detectLanguages(text: string, intent: Intent, current: string) {
  const counts = new Map<string, number>()
  for (const [pattern, id] of SCRIPTS) {
    const hits = text.match(pattern)?.length ?? 0
    if (hits) counts.set(id, hits)
  }
  const latinWords = text.match(/[a-z]{2,}/g) ?? []
  const hinglishHits = text.match(HINGLISH)?.length ?? 0
  if (hinglishHits) counts.set('hi', (counts.get('hi') ?? 0) + hinglishHits * 3)
  if (latinWords.length - hinglishHits >= 2) counts.set('en', latinWords.length - hinglishHits)

  const detected = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)

  const requested = LANGUAGES.find((language) => {
    if (language.id === 'en' && (intent === 'english' || !rx('english (me|mein|language|bolo)|in english|speak english').test(text))) return false
    return has(text, language.name.toLowerCase()) || text.includes(nfc(language.native).toLowerCase())
  })
  if (requested) return { primary: requested.id, detected, explicit: true }

  const indic = detected.find((id) => id !== 'en')
  if (!indic) return { primary: detected[0] ?? current, detected, explicit: false }

  // Dialects share a script with their bridge language, so keep the user's chosen dialect.
  const currentLanguage = languageById(current)
  const sameFamily = currentLanguage.strings === indic || currentLanguage.voiceLang === indic || currentLanguage.id === indic
  return { primary: sameFamily ? current : indic, detected, explicit: false }
}

const YES = ['yes', 'yeah', 'correct', 'right', 'ok', 'okay', 'haan', 'han', 'ha', 'ji', 'sahi', 'theek', 'thik', 'bilkul', 'हाँ', 'हां', 'जी', 'सही', 'ठीक', 'बिल्कुल', 'হ্যাঁ', 'ঠিক', 'ஆம்', 'சரி', 'అవును', 'సరే', 'हो', 'होय', 'બરાબર', 'હા', 'ಹೌದು', 'ಸರಿ', 'അതെ', 'ശരി', 'ਹਾਂ', 'ହଁ', 'ہاں', 'হয়']
const NO = ['no', 'nope', 'wrong', 'incorrect', 'nahi', 'nahin', 'na', 'galat', 'नहीं', 'नही', 'गलत', 'ग़लत', 'না', 'ভুল', 'இல்லை', 'தவறு', 'కాదు', 'తప్పు', 'नाही', 'ના', 'ಇಲ್ಲ', 'ತಪ್ಪು', 'അല്ല', 'ਨਹੀਂ', 'ନା', 'نہیں', 'নহয়']

export function detectYesNo(utterance: string): 'yes' | 'no' | null {
  const text = normalise(utterance).toLowerCase().replace(/[.,!?।॥]/g, ' ').trim()
  const words = text.split(' ').filter(Boolean)
  if (!words.length || words.length > 5) return null
  const includes = (list: string[]) => list.some((word) => words.includes(nfc(word)))
  if (includes(NO)) return 'no'
  if (includes(YES)) return 'yes'
  return null
}

function cleanFreeSpeech(original: string, intent: SectionId) {
  const text = nfc(original).trim()
  const leadIn: Partial<Record<SectionId, RegExp>> = {
    community: /^.*?(post karo|post kar do|post kar|post this|पोस्ट करो|पोस्ट कर)\s*[:,-]?\s*/i,
    english: /^.*?(kaise bolte hain|kaise bolte hai|kaise kahenge|how (do|to) (i |you )?say|in english|english mein|english me)\s*[:,-]?\s*/i,
  }
  const pattern = leadIn[intent]
  const cleaned = pattern ? text.replace(pattern, '').trim() : text
  return cleaned.length >= 3 ? cleaned : text
}

export function understandLocally(utterance: string, context: Context): Draft {
  const text = normalise(utterance).toLowerCase()
  const wordCount = text.split(' ').filter(Boolean).length

  let intent: Intent = 'unknown'
  if (OUT_OF_SCOPE.test(text)) {
    intent = 'out_of_scope'
  } else {
    let best = 0
    for (const id of PRIORITY) {
      const { strong, weak } = KEYWORDS[id]
      const score =
        strong.filter((keyword) => has(text, keyword)).length * 3 +
        weak.filter((keyword) => has(text, keyword)).length
      if (score > best) {
        best = score
        intent = id
      }
    }
  }

  const slots = intent === 'out_of_scope' ? {} : extractSlots(text)
  const name = extractName(utterance)

  // A follow-up inside a section ("62 saal, Bihar") carries no intent keyword of its own.
  const hasDetails = Object.keys(slots).length > 0
  if (intent === 'unknown' && context.section !== 'home' && (hasDetails || FREE_SPEECH.includes(context.section))) {
    intent = context.section
  }
  if (isSectionId(intent) && FREE_SPEECH.includes(intent)) {
    slots.text = cleanFreeSpeech(utterance, intent)
  }

  const language = detectLanguages(text, intent, context.languageId)

  let confidence = 0.5
  if (intent !== 'unknown') confidence += 0.2
  if (name) confidence += 0.08
  confidence += Math.min(0.15, Object.keys(slots).length * 0.05)
  if (wordCount < 3) confidence = Math.min(confidence, 0.5)
  if (language.detected.length > 1) confidence -= 0.05

  return {
    intent,
    name,
    languageId: language.primary,
    languageChanged: language.primary !== context.languageId,
    detectedLanguages: language.detected.map((id) => languageById(id).name),
    slots,
    confidence: Math.max(0.2, Math.min(0.88, Number(confidence.toFixed(2)))),
  }
}

const LABELS: Record<string, Bilingual> = {
  name: { en: 'Name', hi: 'नाम' },
  age: { en: 'Age', hi: 'उम्र' },
  state: { en: 'State', hi: 'राज्य' },
  income: { en: 'Yearly income', hi: 'सालाना आय' },
  category: { en: 'Category', hi: 'वर्ग' },
  members: { en: 'Family members', hi: 'परिवार के सदस्य' },
  cardType: { en: 'Ration card type', hi: 'राशन कार्ड प्रकार' },
  purpose: { en: 'Work', hi: 'काम' },
  document: { en: 'Document', hi: 'दस्तावेज़' },
  month: { en: 'Month', hi: 'महीना' },
  text: { en: 'What you said', hi: 'आपने कहा' },
}

const DOCUMENT_NAMES: Record<string, string> = { aadhaar: 'Aadhaar', pan: 'PAN', residence: 'Residence certificate' }

export const rupees = (value: number) => `₹${value.toLocaleString('en-IN')}`

/** Details that must never be assumed: they are read back and confirmed before use. */
export function criticalDetails(draft: Pick<Draft, 'name' | 'slots' | 'intent'>): CriticalDetail[] {
  const { slots } = draft
  const details: CriticalDetail[] = []
  const add = (key: string, value: string | undefined) => {
    if (value) details.push({ label: LABELS[key], value })
  }
  add('name', draft.name)
  add('age', slots.age?.toString())
  add('state', slots.state)
  add('income', slots.income !== undefined ? rupees(slots.income) : undefined)
  add('category', slots.category)
  add('members', slots.members?.toString())
  add('cardType', slots.cardType)
  add('purpose', slots.purpose)
  add('document', slots.document ? DOCUMENT_NAMES[slots.document] : undefined)
  add('month', slots.month && !['current', 'previous'].includes(slots.month) ? slots.month : undefined)
  if (slots.text) add('text', slots.text.length > 160 ? `${slots.text.slice(0, 157)}...` : slots.text)
  return details
}

export function readBack(draft: Draft): Bilingual {
  const details = criticalDetails(draft).filter((detail) => detail.label !== LABELS.name)
  const section = isSectionId(draft.intent) ? sectionById(draft.intent) : undefined
  const language = languageById(draft.languageId)

  const en: string[] = []
  const hi: string[] = []
  if (draft.name) {
    en.push(`your name is ${draft.name}`)
    hi.push(`आपका नाम ${draft.name} है`)
  }
  if (draft.languageChanged) {
    en.push(`your language is ${language.name}`)
    hi.push(`आपकी भाषा ${language.native} है`)
  }
  if (section) {
    en.push(`you need ${section.title.en}`)
    hi.push(`आपको ${section.title.hi} चाहिए`)
  }
  const tailEn = details.map((detail) => `${detail.label.en}: ${detail.value}.`).join(' ')
  const tailHi = details.map((detail) => `${detail.label.hi}: ${detail.value}।`).join(' ')

  return {
    en: `I heard: ${en.join(', ') || 'these details'}. ${tailEn}`.trim(),
    hi: `मैंने सुना: ${hi.join(', ') || 'ये जानकारी'}। ${tailHi}`.trim(),
  }
}
