import type { Bilingual } from '@/lib/types'

export interface Forum {
  id: string
  name: Bilingual
  /** Words in the citizen's account that point to this forum. */
  pattern: RegExp
  fee: Bilingual
  limit: Bilingual
  helpline?: string
  /** Pin on the offices map, when the sample area has one. */
  placeId?: string
  steps: Bilingual[]
}

const step = (en: string, hi: string): Bilingual => ({ en, hi })

export const FORUMS: Forum[] = [
  {
    id: 'consumer',
    name: { en: 'District Consumer Commission', hi: 'ज़िला उपभोक्ता आयोग' },
    pattern: /dukandar|shopkeeper|shop|product|fridge|phone|refund|defect|warranty|guarantee|company|online order|delivery|paise wapas|दुकानदार|सामान|पैसे वापस|वारंटी|गारंटी/i,
    fee: { en: 'No fee for claims up to ₹5 lakh', hi: '₹5 लाख तक के दावे पर कोई शुल्क नहीं' },
    limit: { en: 'File within 2 years of the problem', hi: 'समस्या के 2 साल के भीतर दायर कीजिए' },
    helpline: '1915',
    placeId: 'court-consumer',
    steps: [
      step('Keep the bill, warranty card, photos and any messages with the seller.', 'बिल, वारंटी कार्ड, फ़ोटो और दुकानदार के साथ हुए संदेश संभालकर रखिए।'),
      step('Send the seller a written notice asking for repair, replacement or refund, and give 15 days.', 'दुकानदार को लिखित नोटिस भेजिए जिसमें मरम्मत, बदली या पैसे वापसी माँगिए, और 15 दिन का समय दीजिए।'),
      step('If there is no answer, call the consumer helpline 1915 to try a settlement.', 'जवाब न मिले तो समझौते के लिए उपभोक्ता हेल्पलाइन 1915 पर फ़ोन कीजिए।'),
      step('File the complaint at the District Consumer Commission, or online on e-Daakhil.', 'ज़िला उपभोक्ता आयोग में, या ई-दाखिल पर ऑनलाइन, शिकायत दायर कीजिए।'),
      step('Go on the hearing date. You may speak for yourself; a lawyer is not compulsory.', 'सुनवाई की तारीख़ पर जाइए। आप खुद अपनी बात रख सकते हैं; वकील ज़रूरी नहीं है।'),
    ],
  },
  {
    id: 'labour',
    name: { en: 'Labour Commissioner office', hi: 'श्रम आयुक्त कार्यालय' },
    pattern: /salary|wages|mazdoori|majdoori|tankhwah|vetan|employer|malik|contractor|thekedar|naukri se nikal|मज़दूरी|मजदूरी|वेतन|तनख़्वाह|ठेकेदार|मालिक/i,
    fee: { en: 'No fee for a wage complaint', hi: 'मज़दूरी की शिकायत पर कोई शुल्क नहीं' },
    limit: { en: 'Complain as early as you can, usually within 1 year', hi: 'जितनी जल्दी हो सके शिकायत कीजिए, आम तौर पर 1 साल के भीतर' },
    steps: [
      step('Write down the employer name, work place, days worked and the amount not paid.', 'मालिक का नाम, काम की जगह, काम के दिन और बकाया रकम लिख लीजिए।'),
      step('Keep any proof: attendance, messages, bank entries or co-workers who saw you work.', 'कोई भी प्रमाण रखिए: हाज़िरी, संदेश, बैंक की एंट्री या साथ काम करने वाले गवाह।'),
      step('Give a written complaint to the Labour Commissioner office of your district.', 'अपने ज़िले के श्रम आयुक्त कार्यालय में लिखित शिकायत दीजिए।'),
      step('The officer calls both sides for a settlement meeting.', 'अधिकारी दोनों पक्षों को समझौते की बैठक के लिए बुलाता है।'),
      step('If it is not settled, the matter goes to the Labour Court.', 'समझौता न हो तो मामला श्रम न्यायालय में जाता है।'),
    ],
  },
  {
    id: 'police',
    name: { en: 'Police station (FIR)', hi: 'थाना (एफ़आईआर)' },
    pattern: /theft|stolen|chori|assault|maar|beat|threat|dhamki|harass|cheat|fraud|missing|चोरी|मारपीट|धमकी|धोखा|छेड़/i,
    fee: { en: 'An FIR and its copy are free', hi: 'एफ़आईआर और उसकी प्रति मुफ़्त है' },
    limit: { en: 'Report as soon as possible', hi: 'जल्द से जल्द रिपोर्ट कीजिए' },
    helpline: '112',
    placeId: 'police-punjagutta',
    steps: [
      step('In an emergency call 112. For money lost to online fraud call 1930 at once.', 'आपात स्थिति में 112 पर फ़ोन कीजिए। ऑनलाइन ठगी में पैसे गए हों तो तुरंत 1930 पर फ़ोन कीजिए।'),
      step('Go to any police station. A Zero FIR can be given even outside your area.', 'किसी भी थाने में जाइए। ज़ीरो एफ़आईआर आपके इलाके के बाहर भी दी जा सकती है।'),
      step('Tell or write what happened, when, where and who was there.', 'बताइए या लिखिए कि क्या हुआ, कब, कहाँ और वहाँ कौन था।'),
      step('Have it read back to you, sign it, and take your free copy.', 'उसे पढ़वाकर सुनिए, दस्तख़त कीजिए और अपनी मुफ़्त प्रति लीजिए।'),
      step('If the station refuses, write to the Superintendent of Police or go to the Magistrate.', 'थाना मना करे तो पुलिस अधीक्षक को लिखिए या मजिस्ट्रेट के पास जाइए।'),
    ],
  },
  {
    id: 'family',
    name: { en: 'Family Court', hi: 'परिवार न्यायालय' },
    pattern: /maintenance|divorce|talaq|dowry|dahej|domestic|husband|pati|custody|गुज़ारा|तलाक|दहेज|घरेलू हिंसा|पति/i,
    fee: { en: 'Low court fee; free legal aid for women', hi: 'कम अदालती शुल्क; महिलाओं के लिए मुफ़्त कानूनी सहायता' },
    limit: { en: 'Seek help early; time limits differ by case', hi: 'जल्दी मदद लीजिए; समय सीमा मामले के अनुसार अलग होती है' },
    helpline: '181',
    steps: [
      step('If you are in danger call 112, or the women helpline 181.', 'ख़तरा हो तो 112 पर, या महिला हेल्पलाइन 181 पर फ़ोन कीजिए।'),
      step('Keep marriage proof, photos, medical papers and messages safely.', 'शादी का प्रमाण, फ़ोटो, इलाज के कागज़ और संदेश सुरक्षित रखिए।'),
      step('Meet the Protection Officer or the free legal aid clinic in your district.', 'अपने ज़िले के संरक्षण अधिकारी या मुफ़्त कानूनी सहायता केंद्र से मिलिए।'),
      step('File the application in the Family Court or before the Magistrate.', 'परिवार न्यायालय में या मजिस्ट्रेट के सामने आवेदन दायर कीजिए।'),
    ],
  },
  {
    id: 'property',
    name: { en: 'Civil Court', hi: 'सिविल अदालत' },
    pattern: /land|zameen|jameen|property|kabza|rent|tenant|kiraya|landlord|boundary|makan|ज़मीन|जमीन|कब्ज़ा|किराया|मकान/i,
    fee: { en: 'Court fee depends on the value of the claim', hi: 'अदालती शुल्क दावे की कीमत पर निर्भर है' },
    limit: { en: 'Usually 3 years for money, 12 years for land possession', hi: 'पैसे के लिए आम तौर पर 3 साल, ज़मीन के कब्ज़े के लिए 12 साल' },
    placeId: 'court-civil',
    steps: [
      step('Collect the land record, sale deed, tax receipts or rent agreement.', 'ज़मीन का रिकॉर्ड, बिक्री पत्र, कर की रसीदें या किराया अनुबंध इकट्ठा कीजिए।'),
      step('For a land record mistake, first apply at the Tahsildar office.', 'ज़मीन के रिकॉर्ड की ग़लती के लिए पहले तहसील दफ़्तर में आवेदन दीजिए।'),
      step('Send a written notice to the other side and keep a copy.', 'दूसरे पक्ष को लिखित नोटिस भेजिए और एक प्रति रखिए।'),
      step('File a civil suit in the court of the area where the property is.', 'जिस इलाके में संपत्ति है वहाँ की अदालत में सिविल मुकदमा दायर कीजिए।'),
      step('Ask the court about Lok Adalat for a faster settlement.', 'जल्दी समझौते के लिए अदालत से लोक अदालत के बारे में पूछिए।'),
    ],
  },
  {
    id: 'rti',
    name: { en: 'Public Information Officer (RTI)', hi: 'जन सूचना अधिकारी (आरटीआई)' },
    pattern: /\brti\b|right to information|suchna|सूचना का अधिकार|आरटीआई/i,
    fee: { en: '₹10 application fee; free for BPL card holders', hi: '₹10 आवेदन शुल्क; बीपीएल कार्ड वालों के लिए मुफ़्त' },
    limit: { en: 'The office must reply within 30 days', hi: 'दफ़्तर को 30 दिन के भीतर जवाब देना होता है' },
    steps: [
      step('Write your questions clearly, one point per line.', 'अपने सवाल साफ़ लिखिए, हर लाइन में एक बात।'),
      step('Address it to the Public Information Officer of that department.', 'उसे उस विभाग के जन सूचना अधिकारी के नाम लिखिए।'),
      step('Pay ₹10 by postal order or at the counter and keep the receipt.', 'पोस्टल ऑर्डर से या काउंटर पर ₹10 भरिए और रसीद रखिए।'),
      step('If there is no reply in 30 days, file a first appeal in the same office.', '30 दिन में जवाब न मिले तो उसी दफ़्तर में पहली अपील कीजिए।'),
    ],
  },
]

/** Where a citizen goes when no specific forum can be told from their words. */
export const LEGAL_AID: Forum = {
  id: 'legalaid',
  name: { en: 'District Legal Services Authority', hi: 'ज़िला विधिक सेवा प्राधिकरण' },
  pattern: /$^/,
  fee: { en: 'Free legal aid for women, children, SC, ST, persons with disabilities and low-income families', hi: 'महिलाओं, बच्चों, अनुसूचित जाति, जनजाति, दिव्यांगों और कम आय वाले परिवारों के लिए मुफ़्त कानूनी सहायता' },
  limit: { en: 'Go early; a lawyer will tell you the time limit', hi: 'जल्दी जाइए; वकील आपको समय सीमा बताएगा' },
  helpline: '15100',
  steps: [
    step('Call the legal aid helpline 15100, or visit the legal aid clinic at the district court.', 'कानूनी सहायता हेल्पलाइन 15100 पर फ़ोन कीजिए, या ज़िला अदालत के कानूनी सहायता केंद्र में जाइए।'),
    step('Tell them what happened and show any papers you have.', 'उन्हें बताइए क्या हुआ और जो कागज़ हैं वे दिखाइए।'),
    step('If you qualify, a lawyer is given to you free of cost.', 'पात्र होने पर आपको मुफ़्त में वकील दिया जाता है।'),
    step('The lawyer tells you the right court and files the papers.', 'वकील सही अदालत बताता है और कागज़ दायर करता है।'),
  ],
}

export function forumFor(facts: string): Forum {
  return FORUMS.find((forum) => forum.pattern.test(facts)) ?? LEGAL_AID
}

export const forumById = (id: string | null) => FORUMS.find((forum) => forum.id === id) ?? (id === LEGAL_AID.id ? LEGAL_AID : undefined)

export const LEGAL_NOTE: Bilingual = {
  en: 'This is a first draft to help you start. It is not legal advice and does not replace a court or a lawyer.',
  hi: 'यह शुरुआत में मदद के लिए पहला मसौदा है। यह कानूनी सलाह नहीं है और अदालत या वकील की जगह नहीं लेता।',
}

export function buildFiling(name: string | undefined, forum: Forum, facts: string, formal: string | null) {
  return [
    `BEFORE THE ${forum.name.en.toUpperCase()}`,
    '',
    `Complainant: ${name ?? '[your full name]'}, [your address]`,
    'Opposite party: [name and address of the person or office you are complaining against]',
    '',
    'FACTS OF THE CASE',
    formal ?? `1. ${facts}`,
    '',
    'RELIEF SOUGHT',
    '[Write what you want: refund, repair, payment of dues, an order, or compensation of ₹____]',
    '',
    'DOCUMENTS ATTACHED',
    '[List bills, photos, messages, earlier complaints and identity proof]',
    '',
    'I state that the facts above are true to my knowledge.',
    '',
    'Place: [place]                Date: [date]',
    `Signature: ${name ?? '[your name]'}`,
  ].join('\n')
}

export interface Lawyer {
  id: string
  name: string
  enrolment: string
  years: number
  court: string
  /** Forum ids this lawyer practises before. */
  areas: string[]
  practice: string[]
  languages: string[]
  consultFee: number
  hearingFee: number
  proBono: boolean
  about: string
}

/** Sample directory for the demo. Real profiles would be verified against the Bar Council roll. */
export const LAWYERS: Lawyer[] = [
  { id: 'reddy', name: 'Adv. Kavitha Reddy', enrolment: 'TS/1184/2011', years: 14, court: 'Nampally Court Complex, Hyderabad', areas: ['consumer', 'property'], practice: ['Consumer disputes', 'Property and rent'], languages: ['Telugu', 'Hindi', 'English'], consultFee: 500, hearingFee: 2500, proBono: false, about: 'Handles consumer commission complaints and tenancy disputes for families and small shop owners.' },
  { id: 'qureshi', name: 'Adv. Imran Qureshi', enrolment: 'TS/2260/2016', years: 9, court: 'City Civil Court, Hyderabad', areas: ['labour', 'police', 'legalaid'], practice: ['Unpaid wages', 'Criminal complaints', 'Bail'], languages: ['Urdu', 'Hindi', 'Telugu', 'English'], consultFee: 300, hearingFee: 1500, proBono: true, about: 'Legal aid panel lawyer. Takes wage recovery and FIR-related matters; free for eligible citizens.' },
  { id: 'iyer', name: 'Adv. Meenakshi Iyer', enrolment: 'TS/0731/2004', years: 21, court: 'Family Court, Hyderabad', areas: ['family', 'legalaid'], practice: ['Maintenance', 'Domestic violence', 'Custody'], languages: ['Tamil', 'Telugu', 'English'], consultFee: 0, hearingFee: 2000, proBono: true, about: 'First consultation is free for women. Works with the district Protection Officer.' },
  { id: 'munda', name: 'Adv. Birsa Munda', enrolment: 'TS/3012/2019', years: 6, court: 'District Court, Ranga Reddy', areas: ['property', 'rti', 'legalaid'], practice: ['Land and forest rights', 'RTI appeals'], languages: ['Santali', 'Hindi', 'Gondi', 'English'], consultFee: 200, hearingFee: 1200, proBono: true, about: 'Works on land record corrections and forest rights claims for tribal and rural families.' },
  { id: 'das', name: 'Adv. Ananya Das', enrolment: 'TS/1675/2013', years: 12, court: 'District Consumer Commission, Hyderabad', areas: ['consumer', 'rti'], practice: ['Online shopping fraud', 'Insurance and banking claims'], languages: ['Bengali', 'Hindi', 'English'], consultFee: 400, hearingFee: 2200, proBono: false, about: 'Represents consumers against e-commerce sellers, insurers and banks.' },
]

export function lawyersFor(forumId: string | null) {
  if (!forumId) return LAWYERS
  const matching = LAWYERS.filter((lawyer) => lawyer.areas.includes(forumId))
  return [...matching, ...LAWYERS.filter((lawyer) => !matching.includes(lawyer))]
}
