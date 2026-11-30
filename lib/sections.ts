import type { Bilingual, SectionId } from '@/lib/types'

export type Tone = 'saffron' | 'green' | 'blue' | 'crimson'

export interface SectionInfo {
  id: SectionId
  title: Bilingual
  blurb: string
  image: string
  alt: string
  tone: Tone
  /** Spoken when the section opens and still needs details. */
  ask: Bilingual
  /** A realistic, often code-mixed, thing a citizen might say. */
  sample: string
}

export const SECTIONS: SectionInfo[] = [
  {
    id: 'tokens',
    title: { en: 'Token & forms', hi: 'टोकन और फ़ॉर्म' },
    blurb: 'Get a queue token and a pre-filled form by voice. No shared screen to touch.',
    image: '/illustrations/tokens.png',
    alt: 'A person holding a queue ticket at a service counter',
    tone: 'saffron',
    ask: {
      en: 'Token and forms. Tell me which office and what work you have.',
      hi: 'टोकन और फ़ॉर्म। बताइए किस दफ़्तर में क्या काम है।',
    },
    sample: 'Mera naam Ramesh hai, mujhe income certificate ke liye token chahiye',
  },
  {
    id: 'schemes',
    title: { en: 'Scheme eligibility', hi: 'योजना पात्रता' },
    blurb: 'Say your age, state, income and category. See matching schemes and missing proofs.',
    image: '/illustrations/schemes.png',
    alt: 'A farmer and an elderly woman receiving an approved benefit document',
    tone: 'green',
    ask: {
      en: 'Scheme eligibility. Tell me your age, state, yearly income and category.',
      hi: 'योजना पात्रता। अपनी उम्र, राज्य, सालाना आय और वर्ग बताइए।',
    },
    sample: 'मैं किसान हूँ, उम्र 62 साल, बिहार से, income 80 हज़ार, OBC, कौन सी योजना मिलेगी',
  },
  {
    id: 'renewals',
    title: { en: 'ID renewals & alerts', hi: 'पहचान पत्र नवीनीकरण' },
    blurb: 'Aadhaar, PAN and residence card updates, expiry alerts and public notices.',
    image: '/illustrations/renewals.png',
    alt: 'An identity card with a renewal arrow, calendar and bell',
    tone: 'saffron',
    ask: {
      en: 'Renewals and alerts. Say Aadhaar, PAN or residence certificate.',
      hi: 'नवीनीकरण और सूचनाएँ। आधार, पैन या निवास प्रमाण पत्र बोलिए।',
    },
    sample: 'Aadhaar card me address update karna hai',
  },
  {
    id: 'wallet',
    title: { en: 'Card wallet', hi: 'कार्ड बटुआ' },
    blurb: 'Show a saved digital card to an official with sensitive digits hidden.',
    image: '/illustrations/wallet.png',
    alt: 'A phone showing identity cards with one partly masked',
    tone: 'blue',
    ask: {
      en: 'Card wallet. Tap a card to show it. Digits stay hidden until you choose.',
      hi: 'कार्ड बटुआ। दिखाने के लिए कार्ड दबाइए। अंक आपके कहने तक छिपे रहेंगे।',
    },
    sample: 'Officer ko mera ration card dikhao',
  },
  {
    id: 'ration',
    title: { en: 'Ration & complaints', hi: 'राशन और शिकायत' },
    blurb: 'Check what your ration kit should contain and file a photo-backed complaint.',
    image: '/illustrations/ration.png',
    alt: 'Sacks of grain, oil and a weighing scale at a ration shop',
    tone: 'saffron',
    ask: {
      en: 'Ration. Tell me your card type and how many family members.',
      hi: 'राशन। अपना कार्ड प्रकार और परिवार के सदस्य बताइए।',
    },
    sample: 'Ration me chawal kam mila, ghar me 5 log hain, shikayat karni hai',
  },
  {
    id: 'community',
    title: { en: 'Community feed', hi: 'समुदाय मंच' },
    blurb: 'Post unanswered complaints, vote on priorities and organise peacefully.',
    image: '/illustrations/community.png',
    alt: 'Citizens standing together, one recording a video',
    tone: 'green',
    ask: {
      en: 'Community feed. Say your update and I will write the post for you.',
      hi: 'समुदाय मंच। अपनी बात बोलिए, मैं पोस्ट लिख दूँगी।',
    },
    sample: 'Community me post karo: hamari gali ki street light 2 mahine se band hai',
  },
  {
    id: 'map',
    title: { en: 'Offices map & fees', hi: 'दफ़्तर नक्शा और शुल्क' },
    blurb: 'Find Me Seva centres, police stations, offices, courts and lawyers with exact fees.',
    image: '/illustrations/map.png',
    alt: 'A map with pins over a government office, police station and court',
    tone: 'blue',
    ask: {
      en: 'Offices map. Say Me Seva, police station, office, court or lawyer.',
      hi: 'दफ़्तर नक्शा। मी सेवा, थाना, दफ़्तर, अदालत या वकील बोलिए।',
    },
    sample: 'Sabse nazdeek Me Seva centre kahan hai aur income certificate ki fees kitni hai',
  },
  {
    id: 'legal',
    title: { en: 'Legal help', hi: 'कानूनी मदद' },
    blurb: 'Tell your case facts. Get the right forum, steps, a first draft and lawyer profiles.',
    image: '/illustrations/legal.png',
    alt: 'Scales of justice beside a document and a lawyer',
    tone: 'blue',
    ask: {
      en: 'Legal help. Tell me what happened, when, and with whom.',
      hi: 'कानूनी मदद। बताइए क्या हुआ, कब हुआ और किसके साथ।',
    },
    sample: 'Dukandar ne kharab fridge becha aur paise wapas nahi de raha, case karna hai',
  },
  {
    id: 'pension',
    title: { en: 'Pension & money', hi: 'पेंशन और पैसा' },
    blurb: 'Track monthly pension credits, missed months and bills in one place.',
    image: '/illustrations/pension.png',
    alt: 'An elderly man holding a bank passbook with coins and a calendar',
    tone: 'green',
    ask: {
      en: 'Pension and money. Ask if your pension came, or add a bill.',
      hi: 'पेंशन और पैसा। पूछिए पेंशन आई या नहीं, या बिल जोड़िए।',
    },
    sample: 'Is mahine meri pension aayi kya',
  },
  {
    id: 'english',
    title: { en: 'Learn English', hi: 'अंग्रेज़ी सीखें' },
    blurb: 'Say a sentence in your mother tongue and hear how to say it in English.',
    image: '/illustrations/english.png',
    alt: 'A woman speaking with two speech bubbles joined by a bridge',
    tone: 'saffron',
    ask: {
      en: 'Learn English. Say any sentence in your language.',
      hi: 'अंग्रेज़ी सीखें। अपनी भाषा में कोई भी वाक्य बोलिए।',
    },
    sample: 'English me kaise bolte hain: मुझे डॉक्टर से मिलना है',
  },
  {
    id: 'scam',
    title: { en: 'Scam shield', hi: 'ठगी से बचाव' },
    blurb: 'Read out a suspicious call, SMS or email and get an instant warning.',
    image: '/illustrations/scam.png',
    alt: 'A ringing phone with a red warning triangle and a shield',
    tone: 'crimson',
    ask: {
      en: 'Scam shield. Tell me what the caller or message said.',
      hi: 'ठगी से बचाव। बताइए कॉल या संदेश में क्या कहा गया।',
    },
    sample: 'Ek call aaya, bol raha hai KYC band ho jayega, OTP batao',
  },
]

const BY_ID = new Map(SECTIONS.map((section) => [section.id, section]))

export function sectionById(id: SectionId): SectionInfo {
  return BY_ID.get(id)!
}

export function isSectionId(value: unknown): value is SectionId {
  return typeof value === 'string' && BY_ID.has(value as SectionId)
}

export const BOUNDARY: { en: string; hi: string } = {
  en: 'I cannot help with that. VaaniSetu does not diagnose or treat illness, tutor for exams, do business accounting, or bypass biometrics, OTPs or a court. I can help with government services, your rights and safety.',
  hi: 'इसमें मैं मदद नहीं कर सकती। वाणीसेतु बीमारी की जाँच या इलाज, परीक्षा की पढ़ाई, व्यापार का हिसाब, या बायोमेट्रिक, ओटीपी और अदालत को टालने का काम नहीं करता। मैं सरकारी सेवाओं, आपके अधिकारों और सुरक्षा में मदद कर सकती हूँ।',
}

export const NOT_UNDERSTOOD: { en: string; hi: string } = {
  en: 'I did not understand. Please say it again, or tap a picture.',
  hi: 'मैं समझ नहीं पाई। कृपया फिर से बोलिए, या कोई तस्वीर दबाइए।',
}
