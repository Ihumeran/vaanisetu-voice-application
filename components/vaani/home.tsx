'use client'

import { Check, Languages, MessageCircle, Mic, ShieldCheck } from 'lucide-react'
import Image from 'next/image'

import { useVaani } from '@/components/vaani/provider'
import { BigButton, Panel } from '@/components/vaani/ui'
import { prompt } from '@/lib/i18n'
import { SECTIONS, type Tone } from '@/lib/sections'
import type { Bilingual, SectionId } from '@/lib/types'
import { cn } from '@/lib/utils'

const BLURBS_HI: Record<SectionId, string> = {
  tokens: 'बोलकर कतार का टोकन और भरा हुआ फ़ॉर्म पाइए। साझा स्क्रीन छूने की ज़रूरत नहीं।',
  schemes: 'उम्र, राज्य, आय और वर्ग बताइए। मिलती योजनाएँ और बाकी कागज़ देखिए।',
  renewals: 'आधार, पैन और निवास पत्र अपडेट, समाप्ति की चेतावनी और सार्वजनिक सूचनाएँ।',
  wallet: 'अधिकारी को सहेजा हुआ कार्ड दिखाइए, ज़रूरी अंक छिपाकर।',
  ration: 'जानिए राशन में क्या मिलना चाहिए और फ़ोटो के साथ शिकायत कीजिए।',
  community: 'अनसुनी शिकायतें पोस्ट कीजिए, वोट दीजिए और शांति से संगठित होइए।',
  map: 'मी सेवा, थाना, दफ़्तर, अदालत और वकील ढूँढिए, सही शुल्क के साथ।',
  legal: 'अपनी बात बताइए। सही मंच, कदम, पहला मसौदा और वकील पाइए।',
  pension: 'हर महीने की पेंशन, छूटे महीने और बिल एक जगह देखिए।',
  english: 'अपनी भाषा में वाक्य बोलिए और सुनिए अंग्रेज़ी में कैसे कहते हैं।',
  scam: 'शक वाला कॉल, एसएमएस या ईमेल सुनाइए और तुरंत चेतावनी पाइए।',
}

const TONE_BAR: Record<Tone, string> = {
  saffron: 'bg-saffron',
  green: 'bg-safe',
  blue: 'bg-civic',
  crimson: 'bg-alert',
}

const STEPS: { icon: typeof Mic; text: Bilingual }[] = [
  { icon: Mic, text: { en: 'Tap the round button and speak', hi: 'गोल बटन दबाइए और बोलिए' } },
  { icon: MessageCircle, text: { en: 'Say your name, language and need', hi: 'अपना नाम, भाषा और ज़रूरत बताइए' } },
  { icon: Check, text: { en: 'Listen, then say yes to confirm', hi: 'सुनिए, फिर हाँ कहकर पुष्टि कीजिए' } },
]

const SAMPLE_IDS: SectionId[] = ['tokens', 'schemes', 'scam', 'pension']

export function Home({ onChooseLanguage }: { onChooseLanguage: () => void }) {
  const { engine, state, l } = useVaani()

  return (
    <div className="flex flex-col gap-6">
      <Panel className="grid items-center gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl leading-tight font-bold text-balance sm:text-4xl">
            {l({ en: 'Bolti Bhasha, Badalta Bharat', hi: 'बोलती भाषा, बदलता भारत' })}
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground text-pretty">
            {l({
              en: 'One voice, every right. Speak in your own language and I will help you with government work.',
              hi: 'एक आवाज़, हर अधिकार। अपनी भाषा में बोलिए, मैं सरकारी काम में आपकी मदद करूँगी।',
            })}
          </p>
          <div className="flex flex-wrap gap-3">
            <BigButton onClick={() => void engine.activate()} className="min-h-16 px-6 text-xl">
              <Mic aria-hidden="true" />
              {prompt(state.languageId, 'speak').text}
            </BigButton>
            <BigButton tone="plain" onClick={onChooseLanguage} className="min-h-16">
              <Languages aria-hidden="true" />
              {l({ en: 'Choose language', hi: 'भाषा चुनिए' })}
            </BigButton>
          </div>
        </div>
        <div className="relative aspect-[11/6] overflow-hidden rounded-xl">
          <Image
            src="/illustrations/hero.png"
            alt="Citizens of different ages and regions speaking to a phone that answers in their language"
            fill
            priority
            sizes="(min-width: 768px) 480px, 100vw"
            className="object-cover"
          />
        </div>
      </Panel>

      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.text.en} className="flex items-center gap-3 rounded-2xl border bg-background p-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-saffron/15">
              <step.icon className="size-6" aria-hidden="true" />
            </span>
            <span className="text-lg font-medium">
              <span className="sr-only">{index + 1}. </span>
              {l(step.text)}
            </span>
          </li>
        ))}
      </ol>

      <section aria-labelledby="services-title" className="flex flex-col gap-4">
        <h2 id="services-title" className="text-2xl font-semibold">
          {l({ en: 'Or tap a picture', hi: 'या कोई तस्वीर दबाइए' })}
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => void engine.openSection(section.id)}
                className={cn(
                  'flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-card text-left transition-shadow hover:shadow-md',
                  state.highlight === section.id && 'ring-4 ring-warn',
                )}
              >
                <span className={cn('h-1.5 w-full', TONE_BAR[section.tone])} aria-hidden="true" />
                <span className="relative block aspect-[4/3] w-full bg-background">
                  <Image src={section.image} alt={section.alt} fill sizes="(min-width: 1024px) 240px, (min-width: 768px) 33vw, 50vw" loading={section.id === 'tokens' ? 'eager' : 'lazy'} className="object-cover" />
                </span>
                <span className="flex flex-col gap-1 p-3">
                  <span className="text-lg leading-snug font-semibold">{l(section.title)}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{l({ en: section.blurb, hi: BLURBS_HI[section.id] })}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="samples-title" className="flex flex-col gap-3">
        <h2 id="samples-title" className="text-2xl font-semibold">
          {l({ en: 'Try saying', hi: 'ऐसे बोलकर देखिए' })}
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {SECTIONS.filter((section) => SAMPLE_IDS.includes(section.id)).map((section) => (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => void engine.submitText(section.sample)}
                className="flex min-h-14 w-full items-center gap-3 rounded-xl border-2 border-input bg-background px-4 py-2 text-left text-base hover:bg-card"
              >
                <MessageCircle className="size-5 shrink-0 text-saffron" aria-hidden="true" />
                <span dir="auto">{section.sample}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Panel className="flex items-start gap-3 bg-background">
        <ShieldCheck className="mt-1 size-6 shrink-0 text-safe" aria-hidden="true" />
        <div className="flex flex-col gap-1.5 text-base leading-relaxed">
          <p>
            {l({
              en: 'VaaniSetu does not diagnose or treat illness, tutor for exams, or do business accounting. It never bypasses biometrics, OTPs or a court.',
              hi: 'वाणीसेतु बीमारी की जाँच या इलाज, परीक्षा की पढ़ाई या व्यापार का हिसाब नहीं करता। यह बायोमेट्रिक, ओटीपी या अदालत को कभी नहीं टालता।',
            })}
          </p>
          <p className="text-muted-foreground">
            {l({
              en: 'This is a demonstration with sample records, not connected to government systems. Sample tokens, complaints and requests are temporary and clear when you refresh the page.',
              hi: 'यह नमूना रिकॉर्ड वाला प्रदर्शन है, सरकारी प्रणालियों से जुड़ा नहीं है। नमूना टोकन, शिकायतें और अनुरोध अस्थायी हैं और पृष्ठ फिर खोलने पर मिट जाते हैं।',
            })}
          </p>
        </div>
      </Panel>
    </div>
  )
}
