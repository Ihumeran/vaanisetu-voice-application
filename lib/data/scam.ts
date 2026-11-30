import { listEn, listHi } from '@/lib/data/schemes'
import type { Bilingual } from '@/lib/types'

interface Signal {
  id: string
  pattern: RegExp
  weight: number
  label: Bilingual
}

const SIGNALS: Signal[] = [
  { id: 'otp', weight: 3, pattern: /\botp\b|ओटीपी|\bpin\b|\bcvv\b|password|पासवर्ड|पिन/i, label: { en: 'asks for an OTP, PIN or password', hi: 'ओटीपी, पिन या पासवर्ड माँगा' } },
  { id: 'arrest', weight: 3, pattern: /digital arrest|arrest|giraftar|\bcbi\b|customs|narcotics|parcel|court notice|गिरफ़्तार|गिरफ्तार|सीबीआई|पार्सल/i, label: { en: 'threatens arrest or a police case', hi: 'गिरफ़्तारी या पुलिस केस की धमकी दी' } },
  { id: 'remote', weight: 3, pattern: /anydesk|teamviewer|screen share|\bapk\b|install (this|the) app|ऐप डाउनलोड|स्क्रीन शेयर/i, label: { en: 'asks you to install an app or share your screen', hi: 'ऐप डालने या स्क्रीन शेयर करने को कहा' } },
  { id: 'kyc', weight: 2, pattern: /\bkyc\b|केवाईसी|account (will be )?(block|suspend|close)|khata band|band ho jayega|खाता बंद|बंद हो जाएगा/i, label: { en: 'says your account or KYC will be blocked', hi: 'खाता या केवाईसी बंद होने की बात कही' } },
  { id: 'prize', weight: 2, pattern: /lottery|prize|inaam|winner|jeet|\bkbc\b|lucky draw|लॉटरी|इनाम|जीत/i, label: { en: 'promises a prize or lottery', hi: 'इनाम या लॉटरी का लालच दिया' } },
  { id: 'link', weight: 2, pattern: /https?:|www\.|\blink\b|click here|लिंक/i, label: { en: 'sends a link to click', hi: 'दबाने के लिए लिंक भेजा' } },
  { id: 'money', weight: 2, pattern: /processing fee|advance|send money|transfer|\bupi\b|\bqr\b|paise bhej|paisa bhej|पैसे भेज|पैसा भेज|फ़ीस भर/i, label: { en: 'asks you to send money first', hi: 'पहले पैसे भेजने को कहा' } },
  { id: 'job', weight: 2, pattern: /work from home|part.?time job|ghar baithe|earn daily|घर बैठे|रोज़ कमाइए/i, label: { en: 'offers easy money or a job from home', hi: 'घर बैठे कमाई या नौकरी का लालच दिया' } },
  { id: 'bill', weight: 2, pattern: /(bijli|electricity|light|बिजली).{0,40}(cut|kat|disconnect|कट)/i, label: { en: 'says your electricity will be cut tonight', hi: 'आज रात बिजली कटने की बात कही' } },
  { id: 'urgent', weight: 1, pattern: /turant|immediately|urgent|abhi|right now|within \d+|aaj hi|तुरंत|अभी|आज ही/i, label: { en: 'hurries you to act right now', hi: 'तुरंत कुछ करने की जल्दी मचाई' } },
]

export type ScamLevel = 'danger' | 'caution' | 'clear'

export interface Verdict {
  level: ScamLevel
  signals: Bilingual[]
  message: Bilingual
}

export const SCAM_HELPLINE = '1930'

export const SCAM_ADVICE: Bilingual[] = [
  { en: 'Never tell anyone your OTP, PIN or password. A real bank or officer never asks.', hi: 'अपना ओटीपी, पिन या पासवर्ड किसी को मत बताइए। असली बैंक या अधिकारी कभी नहीं माँगता।' },
  { en: 'Cut the call. Do not click the link or install any app.', hi: 'फ़ोन काट दीजिए। लिंक मत दबाइए और कोई ऐप मत डालिए।' },
  { en: 'Police never arrest anyone on a phone or video call.', hi: 'पुलिस कभी फ़ोन या वीडियो कॉल पर गिरफ़्तार नहीं करती।' },
  { en: 'If money has gone, call 1930 at once and tell your bank.', hi: 'पैसे चले गए हों तो तुरंत 1930 पर फ़ोन कीजिए और अपने बैंक को बताइए।' },
]

const DANGER_SCORE = 3

export function analyse(text: string): Verdict {
  const hits = SIGNALS.filter((signal) => signal.pattern.test(text))
  const score = hits.reduce((sum, signal) => sum + signal.weight, 0)
  const signals = hits.map((signal) => signal.label)

  if (score >= DANGER_SCORE) {
    return {
      level: 'danger',
      signals,
      message: {
        en: `Careful! This looks like a scam. It ${listEn(signals.map((signal) => signal.en))}. Do not share anything and do not pay. Cut the call. If money has gone, call 1930 now.`,
        hi: `सावधान! यह ठगी लगती है। इसमें ${listHi(signals.map((signal) => signal.hi))}। कुछ मत बताइए और पैसे मत दीजिए। फ़ोन काट दीजिए। पैसे चले गए हों तो अभी 1930 पर फ़ोन कीजिए।`,
      },
    }
  }
  if (score > 0) {
    return {
      level: 'caution',
      signals,
      message: {
        en: `Be careful. This ${listEn(signals.map((signal) => signal.en))}. Do not share an OTP or pay anything until you check with the office yourself, on a number you already know.`,
        hi: `सावधान रहिए। इसमें ${listHi(signals.map((signal) => signal.hi))}। जब तक आप खुद, अपने जाने-पहचाने नंबर पर, दफ़्तर से जाँच न लें, ओटीपी मत बताइए और पैसे मत दीजिए।`,
      },
    }
  }
  return {
    level: 'clear',
    signals,
    message: {
      en: 'I did not find the usual signs of a scam in this. Still, never share an OTP, and check with the office yourself if you are unsure.',
      hi: 'इसमें मुझे ठगी के आम संकेत नहीं मिले। फिर भी ओटीपी कभी मत बताइए, और शक हो तो खुद दफ़्तर से जाँच लीजिए।',
    },
  }
}

export const SCAM_SAMPLES = [
  'Dear customer, your bank KYC is pending. Account will be blocked today. Click this link and share OTP.',
  'Main CBI se bol raha hoon, aapke naam ka parcel pakda gaya hai, video call par rahiye warna arrest hoga.',
  'Aapki pension is mahine 5 tareekh ko bank me jama hogi.',
]
