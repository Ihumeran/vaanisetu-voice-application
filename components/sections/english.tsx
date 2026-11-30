'use client'

import { useState } from 'react'
import { useVaani } from '@/components/vaani/provider'
import { BigButton, Choice, Panel, TextArea } from '@/components/vaani/ui'
import { CivicTitle, SafeNote } from './shared'
import { PHRASEBOOK } from '@/lib/data/english'

export function EnglishView() {
  const { engine, l, state } = useVaani()
  const [phrase, setPhrase] = useState('')
  const [translation, setTranslation] = useState('')
  const [loading, setLoading] = useState(false)
  function choose(native: string) {
    const match = PHRASEBOOK.find((item) => item.native === native)
    setPhrase(native)
    setTranslation(match?.english ?? '')
  }
  async function translate() {
    const text = phrase.trim()
    if (!text) return
    const match = PHRASEBOOK.find((item) => item.native === text)
    if (match) { setTranslation(match.english); return }
    setLoading(true)
    try {
      const response = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phrase: text, lang: state.languageId }) })
      const payload = await response.json() as { text?: string }
      setTranslation(payload.text && payload.text !== text ? payload.text : 'Please ask the office to speak slowly. / कृपया दफ़्तर में धीरे बोलने को कहें।')
    } catch {
      setTranslation('Please ask the office to speak slowly. / कृपया दफ़्तर में धीरे बोलने को कहें।')
    } finally { setLoading(false) }
  }
  return <div className="grid gap-4"><Panel className="grid gap-3"><CivicTitle>{l({ en: 'Practise useful phrases for the counter', hi: 'काउंटर पर काम आने वाले वाक्य सीखिए' })}</CivicTitle><p className="text-sm text-muted-foreground">{l({ en: 'Tap a phrase to see and hear a simple English version.', hi: 'सरल अंग्रेज़ी देखने और सुनने के लिए वाक्य दबाएँ।' })}</p><div className="grid gap-2 sm:grid-cols-2">{PHRASEBOOK.map((item) => <Choice key={item.native} selected={phrase === item.native} className="justify-start text-left" onClick={() => choose(item.native)}>{item.native}</Choice>)}</div><TextArea label={l({ en: 'Or enter a short phrase', hi: 'या छोटा वाक्य लिखिए' })} value={phrase} onChange={(event) => setPhrase(event.target.value)} maxLength={250} /><BigButton tone="blue" disabled={!phrase.trim() || loading} onClick={() => void translate()}>{l(loading ? { en: 'Translating…', hi: 'अनुवाद हो रहा है…' } : { en: 'Translate to simple English', hi: 'सरल अंग्रेज़ी में अनुवाद करें' })}</BigButton>{translation && <div className="rounded-xl border-2 border-civic/30 bg-civic/5 p-4"><p className="text-xs font-bold uppercase tracking-wide text-civic">{l({ en: 'Try saying', hi: 'ऐसे बोलें' })}</p><p className="mt-2 text-xl font-semibold">{translation}</p><button type="button" onClick={() => void engine.sayEnglish(translation)} className="mt-3 min-h-11 rounded-lg border px-3 text-sm font-semibold">{l({ en: 'Hear pronunciation', hi: 'उच्चारण सुनें' })}</button></div>}</Panel><SafeNote>{l({ en: 'Phrasebook examples are checked sample sentences. Machine translations may be wrong for legal or medical needs; ask a trusted interpreter for important decisions.', hi: 'वाक्य-पुस्तिका में जाँचे हुए नमूने हैं। क़ानूनी या चिकित्सा ज़रूरतों में मशीन अनुवाद ग़लत हो सकता है; ज़रूरी फ़ैसलों के लिए भरोसेमंद अनुवादक से पूछें।' })}</SafeNote></div>
}
