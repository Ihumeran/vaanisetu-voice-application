import type { Bilingual } from '@/lib/types'

export type PostKind = 'complaint' | 'update' | 'protest'

export const POST_KINDS: Record<PostKind, Bilingual> = {
  complaint: { en: 'Unanswered complaint', hi: 'अनसुनी शिकायत' },
  update: { en: 'Update', hi: 'जानकारी' },
  protest: { en: 'Peaceful gathering', hi: 'शांतिपूर्ण सभा' },
}

export interface Comment {
  author: string
  text: string
}

export interface Post {
  id: string
  kind: PostKind
  author: string
  place: string
  text: string
  /** Days the complaint has gone without an official reply. */
  daysOpen?: number
  /** When and where a peaceful gathering meets. */
  gathering?: Bilingual
  video?: string
  votes: number
  alsoAffected: number
  joining: number
  comments: Comment[]
  sample: boolean
}

export const SAMPLE_POSTS: Post[] = [
  {
    id: 'p-light',
    kind: 'complaint',
    author: 'Lakshmi',
    place: 'Ward 12, Ameerpet',
    text: 'हमारी गली की स्ट्रीट लाइट 2 महीने से बंद है। रात में औरतों और बच्चों को डर लगता है। शिकायत नंबर मिला पर कोई नहीं आया।',
    daysOpen: 61,
    votes: 48,
    alsoAffected: 23,
    joining: 0,
    comments: [{ author: 'Salim', text: 'Hamari gali me bhi same problem hai.' }],
    sample: true,
  },
  {
    id: 'p-water',
    kind: 'protest',
    author: 'Ward 12 residents',
    place: 'Ward office, Ameerpet',
    text: 'Drinking water comes only once in four days. We will hand a signed letter to the ward officer together, quietly and peacefully.',
    gathering: { en: 'Sunday, 10 in the morning, in front of the ward office', hi: 'रविवार, सुबह 10 बजे, वार्ड दफ़्तर के सामने' },
    votes: 112,
    alsoAffected: 64,
    joining: 37,
    comments: [],
    sample: true,
  },
  {
    id: 'p-ration',
    kind: 'complaint',
    author: 'Ramesh',
    place: 'Fair price shop 214',
    text: 'Ration dukaan mahine me sirf 3 din khulti hai. Chawal 2 kilo kam diya gaya.',
    daysOpen: 19,
    votes: 31,
    alsoAffected: 17,
    joining: 0,
    comments: [],
    sample: true,
  },
  {
    id: 'p-camp',
    kind: 'update',
    author: 'Anganwadi worker Sunitha',
    place: 'Community hall',
    text: 'A free camp for pension and Aadhaar corrections is at the community hall on Friday. Bring your Aadhaar card and bank passbook.',
    votes: 22,
    alsoAffected: 0,
    joining: 0,
    comments: [],
    sample: true,
  },
]

export const PEACEFUL_NOTE: Bilingual = {
  en: 'Keep every gathering peaceful and lawful. Tell the local police station in advance, do not block roads or ambulances, and never damage property.',
  hi: 'हर सभा शांतिपूर्ण और कानून के भीतर रखिए। पहले से थाने को सूचना दीजिए, सड़क या एम्बुलेंस का रास्ता मत रोकिए, और किसी संपत्ति को नुकसान मत पहुँचाइए।',
}

const PROTEST_WORDS = /protest|andolan|dharna|rally|gather|sabha|आंदोलन|धरना|सभा|रैली/i
const COMPLAINT_WORDS = /complain|shikayat|band hai|nahi aaya|no one came|not working|kharab|शिकायत|बंद है|खराब|नहीं आया/i

export function kindFromSpeech(text: string): PostKind {
  if (PROTEST_WORDS.test(text)) return 'protest'
  if (COMPLAINT_WORDS.test(text)) return 'complaint'
  return 'update'
}

export function newPost(author: string, text: string, kind: PostKind, video?: string): Post {
  return {
    id: `p-${Date.now().toString(36)}`,
    kind,
    author,
    place: 'Your area',
    text,
    daysOpen: kind === 'complaint' ? 0 : undefined,
    video,
    votes: 1,
    alsoAffected: 0,
    joining: kind === 'protest' ? 1 : 0,
    comments: [],
    sample: false,
  }
}

export const byPriority = (posts: Post[]) => [...posts].sort((a, b) => b.votes - a.votes)
