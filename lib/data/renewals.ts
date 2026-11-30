import type { ProofId } from '@/lib/data/schemes'
import type { Bilingual, Slots } from '@/lib/types'

export type GuideId = NonNullable<Slots['document']>

export interface Guide {
  id: GuideId
  title: Bilingual
  where: Bilingual
  fee: Bilingual
  time: Bilingual
  steps: Bilingual[]
  proofs: ProofId[]
  placeType: NonNullable<Slots['placeType']>
}

export const GUIDES: Record<GuideId, Guide> = {
  aadhaar: {
    id: 'aadhaar',
    title: { en: 'Aadhaar update', hi: 'आधार अपडेट' },
    where: { en: 'Aadhaar Seva Kendra', hi: 'आधार सेवा केंद्र' },
    fee: { en: 'About ₹75 for name or address, ₹125 for fingerprint or photo', hi: 'नाम या पते के लिए लगभग ₹75, उँगली की छाप या फ़ोटो के लिए ₹125' },
    time: { en: 'Usually 7 to 30 days', hi: 'आम तौर पर 7 से 30 दिन' },
    steps: [
      { en: 'Take your Aadhaar card and one proof of the new detail, such as an address proof.', hi: 'अपना आधार कार्ड और नई जानकारी का एक प्रमाण, जैसे पते का प्रमाण, साथ लीजिए।' },
      { en: 'Take a token at the Aadhaar Seva Kendra.', hi: 'आधार सेवा केंद्र पर टोकन लीजिए।' },
      { en: 'The operator types the update. Check it on the screen before saying yes.', hi: 'ऑपरेटर अपडेट भरता है। हाँ कहने से पहले स्क्रीन पर जाँच लीजिए।' },
      { en: 'Give your fingerprint or OTP yourself at the counter.', hi: 'काउंटर पर अपनी उँगली की छाप या ओटीपी खुद दीजिए।' },
      { en: 'Keep the receipt. Its update number shows the status later.', hi: 'रसीद संभालकर रखिए। उसके अपडेट नंबर से बाद में स्थिति दिखती है।' },
    ],
    proofs: ['aadhaar', 'residence'],
    placeType: 'aadhaar',
  },
  pan: {
    id: 'pan',
    title: { en: 'PAN card correction or reprint', hi: 'पैन कार्ड सुधार या दोबारा छपाई' },
    where: { en: 'A PAN service centre, or the official PAN website', hi: 'पैन सेवा केंद्र, या पैन की सरकारी वेबसाइट' },
    fee: { en: 'About ₹107 for a printed card sent within India', hi: 'भारत में भेजे जाने वाले छपे कार्ड के लिए लगभग ₹107' },
    time: { en: 'About 15 days', hi: 'लगभग 15 दिन' },
    steps: [
      { en: 'Keep your PAN number and Aadhaar card ready.', hi: 'अपना पैन नंबर और आधार कार्ड तैयार रखिए।' },
      { en: 'Fill the correction form at a PAN centre or on the website.', hi: 'पैन केंद्र या वेबसाइट पर सुधार फ़ॉर्म भरिए।' },
      { en: 'Give proof of identity, address and date of birth.', hi: 'पहचान, पते और जन्म तिथि का प्रमाण दीजिए।' },
      { en: 'Confirm with the OTP that comes to your own phone.', hi: 'अपने ही फ़ोन पर आए ओटीपी से पुष्टि कीजिए।' },
      { en: 'Pay the fee and keep the acknowledgement number.', hi: 'शुल्क भरिए और पावती नंबर संभालकर रखिए।' },
    ],
    proofs: ['aadhaar', 'age'],
    placeType: 'meseva',
  },
  residence: {
    id: 'residence',
    title: { en: 'Residence certificate', hi: 'निवास प्रमाण पत्र' },
    where: { en: 'Me Seva centre or Tahsildar office', hi: 'मी सेवा केंद्र या तहसील दफ़्तर' },
    fee: { en: 'About ₹45 at a Me Seva centre', hi: 'मी सेवा केंद्र पर लगभग ₹45' },
    time: { en: 'About 7 to 15 days', hi: 'लगभग 7 से 15 दिन' },
    steps: [
      { en: 'Take Aadhaar, ration card and an address proof such as an electricity bill.', hi: 'आधार, राशन कार्ड और पते का प्रमाण, जैसे बिजली का बिल, साथ लीजिए।' },
      { en: 'Take a token and give the application at the counter.', hi: 'टोकन लीजिए और काउंटर पर आवेदन दीजिए।' },
      { en: 'The village or ward officer checks your address.', hi: 'गाँव या वार्ड अधिकारी आपका पता जाँचता है।' },
      { en: 'Collect the certificate using your application number.', hi: 'अपने आवेदन नंबर से प्रमाण पत्र ले लीजिए।' },
    ],
    proofs: ['aadhaar', 'ration'],
    placeType: 'meseva',
  },
}

export const OTP_NOTE: Bilingual = {
  en: 'VaaniSetu cannot give an OTP or fingerprint for you. Only you can do that step, at the official counter or website.',
  hi: 'वाणीसेतु आपकी जगह ओटीपी या उँगली की छाप नहीं दे सकता। यह कदम केवल आप खुद, सरकारी काउंटर या वेबसाइट पर कर सकते हैं।',
}

export function guideSpeech(guide: Guide): Bilingual {
  return {
    en: `${guide.title.en}. Go to: ${guide.where.en}. Fee: ${guide.fee.en}. Time: ${guide.time.en}. There are ${guide.steps.length} steps on the screen. First: ${guide.steps[0].en}`,
    hi: `${guide.title.hi}। यहाँ जाइए: ${guide.where.hi}। शुल्क: ${guide.fee.hi}। समय: ${guide.time.hi}। स्क्रीन पर ${guide.steps.length} कदम हैं। पहला: ${guide.steps[0].hi}`,
  }
}

export interface Notice {
  id: string
  kind: 'law' | 'notice' | 'deadline'
  title: Bilingual
  body: Bilingual
  sample: boolean
}

export const NOTICES: Notice[] = [
  {
    id: 'zero-fir',
    kind: 'law',
    title: { en: 'New criminal laws', hi: 'नए आपराधिक कानून' },
    body: {
      en: 'Since 1 July 2024 the Bharatiya Nyaya Sanhita and two more new laws apply. You can give an FIR at any police station. This is called a Zero FIR.',
      hi: '1 जुलाई 2024 से भारतीय न्याय संहिता और दो और नए कानून लागू हैं। आप किसी भी थाने में एफ़आईआर दे सकते हैं। इसे ज़ीरो एफ़आईआर कहते हैं।',
    },
    sample: false,
  },
  {
    id: 'life-certificate',
    kind: 'deadline',
    title: { en: 'Pension life certificate', hi: 'पेंशन जीवन प्रमाण पत्र' },
    body: {
      en: 'Many pensioners must give a life certificate every November. Ask your bank or pension office about doing it from home with Jeevan Pramaan.',
      hi: 'कई पेंशनधारकों को हर नवंबर जीवन प्रमाण पत्र देना होता है। जीवन प्रमाण से घर बैठे करने के बारे में अपने बैंक या पेंशन दफ़्तर से पूछिए।',
    },
    sample: false,
  },
  {
    id: 'ekyc-camp',
    kind: 'notice',
    title: { en: 'Ration card e-KYC camp', hi: 'राशन कार्ड ई-केवाईसी शिविर' },
    body: {
      en: 'A camp for ration card e-KYC is at the ward office this Saturday, 10 in the morning to 4 in the evening.',
      hi: 'इस शनिवार सुबह 10 से शाम 4 बजे तक वार्ड दफ़्तर में राशन कार्ड ई-केवाईसी शिविर है।',
    },
    sample: true,
  },
]
