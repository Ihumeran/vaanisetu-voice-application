export interface Language {
  id: string
  name: string
  native: string
  group: 'scheduled' | 'regional'
  /** Sarvam translation code used to render text for this language (a bridge language for dialects). */
  translate: string
  /** Sarvam Bulbul voice used to speak to this user. */
  voice: string
  /** Language id whose built-in prompts the voice can pronounce. */
  voiceLang: string
  /** False when the voice cannot read this language's script, so speech uses voiceLang text. */
  voiceReadsNative: boolean
  /** Language id of the built-in prompt set shown on screen. */
  strings: string
  rtl?: boolean
}

function lang(
  id: string,
  name: string,
  native: string,
  group: Language['group'],
  translate: string,
  voice: string,
  voiceLang: string,
  voiceReadsNative: boolean,
  strings: string,
  rtl?: boolean,
): Language {
  return { id, name, native, group, translate, voice, voiceLang, voiceReadsNative, strings, rtl }
}

export const LANGUAGES: Language[] = [
  lang('hi', 'Hindi', 'हिन्दी', 'scheduled', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('en', 'English', 'English', 'scheduled', 'en-IN', 'en-IN', 'en', true, 'en'),
  lang('bn', 'Bengali', 'বাংলা', 'scheduled', 'bn-IN', 'bn-IN', 'bn', true, 'bn'),
  lang('te', 'Telugu', 'తెలుగు', 'scheduled', 'te-IN', 'te-IN', 'te', true, 'te'),
  lang('mr', 'Marathi', 'मराठी', 'scheduled', 'mr-IN', 'mr-IN', 'mr', true, 'mr'),
  lang('ta', 'Tamil', 'தமிழ்', 'scheduled', 'ta-IN', 'ta-IN', 'ta', true, 'ta'),
  lang('ur', 'Urdu', 'اردو', 'scheduled', 'ur-IN', 'hi-IN', 'hi', false, 'ur', true),
  lang('gu', 'Gujarati', 'ગુજરાતી', 'scheduled', 'gu-IN', 'gu-IN', 'gu', true, 'gu'),
  lang('kn', 'Kannada', 'ಕನ್ನಡ', 'scheduled', 'kn-IN', 'kn-IN', 'kn', true, 'kn'),
  lang('ml', 'Malayalam', 'മലയാളം', 'scheduled', 'ml-IN', 'ml-IN', 'ml', true, 'ml'),
  lang('or', 'Odia', 'ଓଡ଼ିଆ', 'scheduled', 'od-IN', 'od-IN', 'or', true, 'or'),
  lang('pa', 'Punjabi', 'ਪੰਜਾਬੀ', 'scheduled', 'pa-IN', 'pa-IN', 'pa', true, 'pa'),
  lang('as', 'Assamese', 'অসমীয়া', 'scheduled', 'as-IN', 'bn-IN', 'bn', true, 'as'),
  lang('mai', 'Maithili', 'मैथिली', 'scheduled', 'mai-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('sat', 'Santali', 'ᱥᱟᱱᱛᱟᱲᱤ', 'scheduled', 'sat-IN', 'hi-IN', 'hi', false, 'hi'),
  lang('ks', 'Kashmiri', 'کٲشُر', 'scheduled', 'ks-IN', 'hi-IN', 'hi', false, 'ur', true),
  lang('ne', 'Nepali', 'नेपाली', 'scheduled', 'ne-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('sd', 'Sindhi', 'سنڌي', 'scheduled', 'sd-IN', 'hi-IN', 'hi', false, 'ur', true),
  lang('kok', 'Konkani', 'कोंकणी', 'scheduled', 'kok-IN', 'mr-IN', 'mr', true, 'mr'),
  lang('doi', 'Dogri', 'डोगरी', 'scheduled', 'doi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('mni', 'Manipuri', 'ꯃꯩꯇꯩꯂꯣꯟ', 'scheduled', 'mni-IN', 'bn-IN', 'bn', false, 'bn'),
  lang('brx', 'Bodo', 'बड़ो', 'scheduled', 'brx-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('sa', 'Sanskrit', 'संस्कृतम्', 'scheduled', 'sa-IN', 'hi-IN', 'hi', true, 'hi'),

  lang('bho', 'Bhojpuri', 'भोजपुरी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('raj', 'Rajasthani', 'राजस्थानी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('gon', 'Gondi', 'गोंडी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('tcy', 'Tulu', 'ತುಳು', 'regional', 'kn-IN', 'kn-IN', 'kn', true, 'kn'),
  lang('kfa', 'Kodava', 'ಕೊಡವ', 'regional', 'kn-IN', 'kn-IN', 'kn', true, 'kn'),
  lang('awa', 'Awadhi', 'अवधी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('hne', 'Chhattisgarhi', 'छत्तीसगढ़ी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('bgc', 'Haryanvi', 'हरियाणवी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('mag', 'Magahi', 'मगही', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('bns', 'Bundeli', 'बुंदेली', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('gbm', 'Garhwali', 'गढ़वळि', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('kfy', 'Kumaoni', 'कुमाऊँनी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('bhb', 'Bhili', 'भीली', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('kru', 'Kurukh', 'कुड़ुख़', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('unr', 'Mundari', 'मुंडारी', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('hoc', 'Ho', 'हो', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('lbj', 'Ladakhi', 'ལ་དྭགས་སྐད', 'regional', 'hi-IN', 'hi-IN', 'hi', true, 'hi'),
  lang('kha', 'Khasi', 'Khasi', 'regional', 'en-IN', 'en-IN', 'en', true, 'en'),
  lang('lus', 'Mizo', 'Mizo ṭawng', 'regional', 'en-IN', 'en-IN', 'en', true, 'en'),
  lang('trp', 'Kokborok', 'Kokborok', 'regional', 'en-IN', 'en-IN', 'en', true, 'en'),
]

const BY_ID = new Map(LANGUAGES.map((language) => [language.id, language]))

export function languageById(id: string | undefined | null): Language {
  return (id && BY_ID.get(id)) || LANGUAGES[0]
}

/** Maps a provider language code ("hi-IN", "od-IN", "hindi") onto a catalogue id. */
export function languageIdFromCode(code: string | undefined | null): string | undefined {
  if (!code) return undefined
  const lowered = code.toLowerCase()
  const short = lowered.split('-')[0]
  if (short === 'od') return 'or'
  if (BY_ID.has(short)) return short
  return LANGUAGES.find((language) => language.name.toLowerCase() === lowered)?.id
}

export const BCP47: Record<string, string> = {
  'od-IN': 'or-IN',
}

export function browserLocale(sarvamCode: string) {
  return BCP47[sarvamCode] ?? sarvamCode
}
