import { languageById } from '@/lib/languages'

export interface PromptSet {
  greet: string
  confirm: string
  noise: string
  notHeard: string
  retry: string
  yes: string
  no: string
  listening: string
  thinking: string
  speak: string
}

export type PromptKey = keyof PromptSet

export const PROMPTS: Record<string, PromptSet> = {
  en: {
    greet: 'Namaste! I am VaaniSetu. Please tell me your name, your language, and what you need.',
    confirm: 'Is this right? Say yes or no.',
    noise: 'There is too much noise. Please come closer and say it again.',
    notHeard: 'I could not hear you. Please say it again.',
    retry: 'Okay. Please tell me again.',
    yes: 'Yes',
    no: 'No',
    listening: 'Listening',
    thinking: 'Understanding',
    speak: 'Tap and speak',
  },
  hi: {
    greet: 'नमस्ते! मैं वाणीसेतु हूँ। कृपया अपना नाम, अपनी भाषा और अपनी ज़रूरत बताइए।',
    confirm: 'क्या यह सही है? हाँ या नहीं बोलिए।',
    noise: 'बहुत शोर है। कृपया पास आकर फिर से बोलिए।',
    notHeard: 'मुझे सुनाई नहीं दिया। कृपया फिर से बोलिए।',
    retry: 'ठीक है। कृपया फिर से बताइए।',
    yes: 'हाँ',
    no: 'नहीं',
    listening: 'सुन रही हूँ',
    thinking: 'समझ रही हूँ',
    speak: 'दबाएँ और बोलें',
  },
  bn: {
    greet: 'নমস্কার! আমি বাণীসেতু। দয়া করে আপনার নাম, আপনার ভাষা এবং আপনার প্রয়োজন বলুন।',
    confirm: 'এটা কি ঠিক? হ্যাঁ বা না বলুন।',
    noise: 'খুব বেশি শব্দ হচ্ছে। দয়া করে কাছে এসে আবার বলুন।',
    notHeard: 'আমি শুনতে পাইনি। দয়া করে আবার বলুন।',
    retry: 'ঠিক আছে। দয়া করে আবার বলুন।',
    yes: 'হ্যাঁ',
    no: 'না',
    listening: 'শুনছি',
    thinking: 'বুঝছি',
    speak: 'চাপুন এবং বলুন',
  },
  ta: {
    greet: 'வணக்கம்! நான் வாணிசேது. உங்கள் பெயர், உங்கள் மொழி, உங்கள் தேவை ஆகியவற்றைச் சொல்லுங்கள்.',
    confirm: 'இது சரியா? ஆம் அல்லது இல்லை என்று சொல்லுங்கள்.',
    noise: 'சத்தம் அதிகமாக உள்ளது. அருகில் வந்து மீண்டும் சொல்லுங்கள்.',
    notHeard: 'எனக்குக் கேட்கவில்லை. மீண்டும் சொல்லுங்கள்.',
    retry: 'சரி. மீண்டும் சொல்லுங்கள்.',
    yes: 'ஆம்',
    no: 'இல்லை',
    listening: 'கேட்கிறேன்',
    thinking: 'புரிந்துகொள்கிறேன்',
    speak: 'அழுத்திப் பேசுங்கள்',
  },
  te: {
    greet: 'నమస్కారం! నేను వాణీసేతు. దయచేసి మీ పేరు, మీ భాష, మీ అవసరం చెప్పండి.',
    confirm: 'ఇది సరైనదేనా? అవును లేదా కాదు అని చెప్పండి.',
    noise: 'చాలా శబ్దం ఉంది. దయచేసి దగ్గరకు వచ్చి మళ్ళీ చెప్పండి.',
    notHeard: 'నాకు వినపడలేదు. దయచేసి మళ్ళీ చెప్పండి.',
    retry: 'సరే. దయచేసి మళ్ళీ చెప్పండి.',
    yes: 'అవును',
    no: 'కాదు',
    listening: 'వింటున్నాను',
    thinking: 'అర్థం చేసుకుంటున్నాను',
    speak: 'నొక్కి మాట్లాడండి',
  },
  mr: {
    greet: 'नमस्कार! मी वाणीसेतू आहे. कृपया तुमचे नाव, तुमची भाषा आणि तुमची गरज सांगा.',
    confirm: 'हे बरोबर आहे का? हो किंवा नाही म्हणा.',
    noise: 'खूप आवाज आहे. कृपया जवळ येऊन पुन्हा सांगा.',
    notHeard: 'मला ऐकू आले नाही. कृपया पुन्हा सांगा.',
    retry: 'ठीक आहे. कृपया पुन्हा सांगा.',
    yes: 'हो',
    no: 'नाही',
    listening: 'ऐकत आहे',
    thinking: 'समजून घेत आहे',
    speak: 'दाबा आणि बोला',
  },
  gu: {
    greet: 'નમસ્તે! હું વાણીસેતુ છું. કૃપા કરીને તમારું નામ, તમારી ભાષા અને તમારી જરૂરિયાત જણાવો.',
    confirm: 'શું આ સાચું છે? હા કે ના બોલો.',
    noise: 'ખૂબ અવાજ છે. કૃપા કરીને નજીક આવીને ફરીથી બોલો.',
    notHeard: 'મને સંભળાયું નહીં. કૃપા કરીને ફરીથી બોલો.',
    retry: 'ઠીક છે. કૃપા કરીને ફરીથી જણાવો.',
    yes: 'હા',
    no: 'ના',
    listening: 'સાંભળું છું',
    thinking: 'સમજું છું',
    speak: 'દબાવો અને બોલો',
  },
  kn: {
    greet: 'ನಮಸ್ಕಾರ! ನಾನು ವಾಣೀಸೇತು. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರು, ನಿಮ್ಮ ಭಾಷೆ ಮತ್ತು ನಿಮ್ಮ ಅಗತ್ಯವನ್ನು ಹೇಳಿ.',
    confirm: 'ಇದು ಸರಿಯೇ? ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ.',
    noise: 'ತುಂಬಾ ಶಬ್ದ ಇದೆ. ದಯವಿಟ್ಟು ಹತ್ತಿರ ಬಂದು ಮತ್ತೆ ಹೇಳಿ.',
    notHeard: 'ನನಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
    retry: 'ಸರಿ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
    yes: 'ಹೌದು',
    no: 'ಇಲ್ಲ',
    listening: 'ಕೇಳುತ್ತಿದ್ದೇನೆ',
    thinking: 'ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ',
    speak: 'ಒತ್ತಿ ಮಾತನಾಡಿ',
  },
  ml: {
    greet: 'നമസ്കാരം! ഞാൻ വാണീസേതു. ദയവായി നിങ്ങളുടെ പേര്, ഭാഷ, ആവശ്യം എന്നിവ പറയൂ.',
    confirm: 'ഇത് ശരിയാണോ? അതെ അല്ലെങ്കിൽ അല്ല എന്ന് പറയൂ.',
    noise: 'വളരെ ശബ്ദമുണ്ട്. ദയവായി അടുത്ത് വന്ന് വീണ്ടും പറയൂ.',
    notHeard: 'എനിക്ക് കേൾക്കാൻ കഴിഞ്ഞില്ല. ദയവായി വീണ്ടും പറയൂ.',
    retry: 'ശരി. ദയവായി വീണ്ടും പറയൂ.',
    yes: 'അതെ',
    no: 'അല്ല',
    listening: 'കേൾക്കുന്നു',
    thinking: 'മനസ്സിലാക്കുന്നു',
    speak: 'അമർത്തി സംസാരിക്കൂ',
  },
  pa: {
    greet: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਵਾਣੀਸੇਤੂ ਹਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ, ਆਪਣੀ ਭਾਸ਼ਾ ਅਤੇ ਆਪਣੀ ਲੋੜ ਦੱਸੋ।',
    confirm: 'ਕੀ ਇਹ ਸਹੀ ਹੈ? ਹਾਂ ਜਾਂ ਨਹੀਂ ਬੋਲੋ।',
    noise: 'ਬਹੁਤ ਸ਼ੋਰ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਨੇੜੇ ਆ ਕੇ ਦੁਬਾਰਾ ਬੋਲੋ।',
    notHeard: 'ਮੈਨੂੰ ਸੁਣਾਈ ਨਹੀਂ ਦਿੱਤਾ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਬੋਲੋ।',
    retry: 'ਠੀਕ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਦੱਸੋ।',
    yes: 'ਹਾਂ',
    no: 'ਨਹੀਂ',
    listening: 'ਸੁਣ ਰਹੀ ਹਾਂ',
    thinking: 'ਸਮਝ ਰਹੀ ਹਾਂ',
    speak: 'ਦਬਾਓ ਅਤੇ ਬੋਲੋ',
  },
  or: {
    greet: 'ନମସ୍କାର! ମୁଁ ବାଣୀସେତୁ। ଦୟାକରି ଆପଣଙ୍କ ନାମ, ଆପଣଙ୍କ ଭାଷା ଏବଂ ଆପଣଙ୍କ ଆବଶ୍ୟକତା କୁହନ୍ତୁ।',
    confirm: 'ଏହା ଠିକ୍ କି? ହଁ କିମ୍ବା ନା କୁହନ୍ତୁ।',
    noise: 'ବହୁତ ଶବ୍ଦ ହେଉଛି। ଦୟାକରି ପାଖକୁ ଆସି ପୁଣି କୁହନ୍ତୁ।',
    notHeard: 'ମୁଁ ଶୁଣିପାରିଲି ନାହିଁ। ଦୟାକରି ପୁଣି କୁହନ୍ତୁ।',
    retry: 'ଠିକ୍ ଅଛି। ଦୟାକରି ପୁଣି କୁହନ୍ତୁ।',
    yes: 'ହଁ',
    no: 'ନା',
    listening: 'ଶୁଣୁଛି',
    thinking: 'ବୁଝୁଛି',
    speak: 'ଦବାନ୍ତୁ ଏବଂ କୁହନ୍ତୁ',
  },
  ur: {
    greet: 'آداب! میں وانی سیتو ہوں۔ براہِ کرم اپنا نام، اپنی زبان اور اپنی ضرورت بتائیے۔',
    confirm: 'کیا یہ درست ہے؟ ہاں یا نہیں بولیے۔',
    noise: 'بہت شور ہے۔ براہِ کرم قریب آ کر دوبارہ بولیے۔',
    notHeard: 'مجھے سنائی نہیں دیا۔ براہِ کرم دوبارہ بولیے۔',
    retry: 'ٹھیک ہے۔ براہِ کرم دوبارہ بتائیے۔',
    yes: 'ہاں',
    no: 'نہیں',
    listening: 'سن رہی ہوں',
    thinking: 'سمجھ رہی ہوں',
    speak: 'دبائیں اور بولیں',
  },
  as: {
    greet: 'নমস্কাৰ! মই বাণীসেতু। অনুগ্ৰহ কৰি আপোনাৰ নাম, আপোনাৰ ভাষা আৰু আপোনাৰ প্ৰয়োজন কওক।',
    confirm: 'এইটো শুদ্ধ নে? হয় বা নহয় কওক।',
    noise: 'বহুত শব্দ হৈছে। অনুগ্ৰহ কৰি ওচৰলৈ আহি আকৌ কওক।',
    notHeard: 'মই শুনা নাপালোঁ। অনুগ্ৰহ কৰি আকৌ কওক।',
    retry: 'ঠিক আছে। অনুগ্ৰহ কৰি আকৌ কওক।',
    yes: 'হয়',
    no: 'নহয়',
    listening: 'শুনি আছোঁ',
    thinking: 'বুজি আছোঁ',
    speak: 'টিপক আৰু কওক',
  },
}

/** Built-in prompt as shown on screen and as handed to the voice for this language. */
export function prompt(languageId: string, key: PromptKey): { text: string; speech: string } {
  const language = languageById(languageId)
  const text = (PROMPTS[language.strings] ?? PROMPTS.hi)[key]
  const speech = language.voiceReadsNative ? text : (PROMPTS[language.voiceLang] ?? PROMPTS.hi)[key]
  return { text, speech }
}
