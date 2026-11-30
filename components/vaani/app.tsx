'use client'

import { Languages, Settings } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useState } from 'react'

import { CommunityView } from '@/components/sections/community'
import { EnglishView } from '@/components/sections/english'
import { LegalView } from '@/components/sections/legal'
import { MapView } from '@/components/sections/map'
import { PensionView } from '@/components/sections/pension'
import { RationView } from '@/components/sections/ration'
import { RenewalsView } from '@/components/sections/renewals'
import { ScamView } from '@/components/sections/scam'
import { SchemesView } from '@/components/sections/schemes'
import { TokensView } from '@/components/sections/tokens'
import { WalletView } from '@/components/sections/wallet'
import { DevPanel } from '@/components/vaani/dev-panel'
import { Home } from '@/components/vaani/home'
import { LanguagePicker } from '@/components/vaani/language-picker'
import { useVaani, VaaniProvider } from '@/components/vaani/provider'
import { SectionFrame } from '@/components/vaani/section-frame'
import { VoiceDock } from '@/components/vaani/voice-dock'
import { languageById } from '@/lib/languages'
import type { SectionId } from '@/lib/types'

const VIEWS: Record<SectionId, () => React.ReactNode> = {
  tokens: TokensView,
  schemes: SchemesView,
  renewals: RenewalsView,
  wallet: WalletView,
  ration: RationView,
  community: CommunityView,
  map: MapView,
  legal: LegalView,
  pension: PensionView,
  english: EnglishView,
  scam: ScamView,
}

function Shell() {
  const { engine, state, l } = useVaani()
  const [languagesOpen, setLanguagesOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const language = languageById(state.languageId)
  const View = state.section === 'home' ? null : VIEWS[state.section]

  useEffect(() => {
    document.documentElement.lang = language.id
    document.documentElement.dir = language.rtl ? 'rtl' : 'ltr'
  }, [language.id, language.rtl])

  return (
    <div className="flex min-h-dvh flex-col pb-48">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
          <button
            type="button"
            onClick={() => void engine.openSection('home')}
            className="flex min-h-12 items-center gap-3 rounded-xl text-left"
            aria-label={l({ en: 'VaaniSetu home', hi: 'वाणीसेतु मुख्य पृष्ठ' })}
          >
            <Image src="/icon.svg" alt="" width={44} height={44} className="size-11 rounded-xl" />
            <span className="flex flex-col leading-tight">
              <span className="text-xl font-bold">VaaniSetu</span>
              <span className="hidden text-sm text-muted-foreground sm:block">Bolti Bhasha, Badalta Bharat</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguagesOpen(true)}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-input bg-background px-4 text-base font-semibold hover:bg-card"
            >
              <Languages className="size-5" aria-hidden="true" />
              <span lang={language.id}>{language.native}</span>
              <span className="sr-only">{l({ en: 'Change language', hi: 'भाषा बदलिए' })}</span>
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Developer settings"
              className="inline-flex size-12 items-center justify-center rounded-full border-2 border-input bg-background hover:bg-card"
            >
              <Settings className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5">
        {View && state.section !== 'home' ? (
          <SectionFrame id={state.section}>
            <View />
          </SectionFrame>
        ) : (
          <Home onChooseLanguage={() => setLanguagesOpen(true)} />
        )}
      </main>

      <VoiceDock />
      <LanguagePicker open={languagesOpen} onClose={() => setLanguagesOpen(false)} />
      <DevPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

export function VaaniApp() {
  return (
    <VaaniProvider>
      <Shell />
    </VaaniProvider>
  )
}
