'use client'

import { useVaani } from '@/components/vaani/provider'
import { Modal } from '@/components/vaani/ui'
import { LANGUAGES, type Language } from '@/lib/languages'
import { cn } from '@/lib/utils'

const GROUPS: { id: Language['group']; title: { en: string; hi: string } }[] = [
  { id: 'scheduled', title: { en: 'Scheduled languages', hi: 'अनुसूचित भाषाएँ' } },
  { id: 'regional', title: { en: 'Regional and tribal languages', hi: 'क्षेत्रीय और जनजातीय भाषाएँ' } },
]

export function LanguagePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { engine, state, l } = useVaani()

  return (
    <Modal open={open} onClose={onClose} title={l({ en: 'Choose your language', hi: 'अपनी भाषा चुनिए' })}>
      <div className="flex flex-col gap-6">
        {GROUPS.map((group) => (
          <section key={group.id} className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-muted-foreground">{l(group.title)}</h3>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {LANGUAGES.filter((language) => language.group === group.id).map((language) => {
                const selected = language.id === state.languageId
                return (
                  <li key={language.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        onClose()
                        void engine.setLanguage(language.id)
                      }}
                      className={cn(
                        'flex min-h-16 w-full flex-col items-start justify-center rounded-xl border-2 px-4 py-2 text-left transition-colors',
                        selected ? 'border-foreground bg-foreground text-background' : 'border-input bg-background hover:bg-card',
                      )}
                    >
                      <span lang={language.id} className="text-lg font-semibold">
                        {language.native}
                      </span>
                      <span className={cn('text-sm', selected ? 'text-background/80' : 'text-muted-foreground')}>{language.name}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        <p className="text-sm leading-relaxed text-muted-foreground">
          {l({
            en: 'You can also just say your language, or switch languages in the middle of a sentence. Dialects are spoken with the closest available voice.',
            hi: 'आप अपनी भाषा बोलकर भी बता सकते हैं, या बात के बीच में भाषा बदल सकते हैं। बोलियाँ सबसे मिलती-जुलती आवाज़ में सुनाई जाती हैं।',
          })}
        </p>
      </div>
    </Modal>
  )
}
