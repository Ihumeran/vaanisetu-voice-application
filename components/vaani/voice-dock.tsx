'use client'

import { Check, Ear, LoaderCircle, Mic, Send, Square, TriangleAlert, Volume2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { useLevel, useVaani } from '@/components/vaani/provider'
import { BigButton, Tag } from '@/components/vaani/ui'
import type { AssistantMessage, ErrorKind, MessageTone } from '@/lib/client/engine'
import { prompt } from '@/lib/i18n'
import { languageById } from '@/lib/languages'
import type { Bilingual, VoiceState } from '@/lib/types'
import { cn } from '@/lib/utils'

const ERROR_LABELS: Record<ErrorKind, Bilingual> = {
  noise: { en: 'Too much noise', hi: 'बहुत शोर है' },
  notHeard: { en: 'Could not hear you', hi: 'सुनाई नहीं दिया' },
  notUnderstood: { en: 'Did not understand', hi: 'समझ नहीं आया' },
  mic: { en: 'Microphone is blocked', hi: 'माइक्रोफ़ोन बंद है' },
  failed: { en: 'Please try again', hi: 'फिर कोशिश कीजिए' },
}

const STATE_STYLES: Record<VoiceState, { button: string; card: string; badge: string }> = {
  idle: { button: 'bg-saffron text-white', card: 'border-border', badge: 'bg-saffron/15 text-foreground' },
  listening: { button: 'bg-civic text-white', card: 'border-civic', badge: 'bg-civic text-white' },
  processing: { button: 'bg-foreground text-background', card: 'border-foreground', badge: 'bg-foreground text-background' },
  confirming: { button: 'bg-warn text-foreground', card: 'border-warn', badge: 'bg-warn/25 text-foreground' },
  error: { button: 'bg-alert text-white', card: 'border-alert', badge: 'bg-alert text-white' },
}

const MESSAGE_TONES: Record<MessageTone, string> = {
  info: 'border-border bg-background',
  safe: 'border-safe bg-safe/10',
  warn: 'border-warn bg-warn/10',
  alert: 'border-alert bg-alert/10',
}

function useStateLabel() {
  const { state, l } = useVaani()
  const line = (key: 'speak' | 'listening' | 'thinking') => prompt(state.languageId, key).text
  if (state.voice === 'listening') return line('listening')
  if (state.voice === 'processing') return line('thinking')
  if (state.voice === 'confirming') return l({ en: 'Please confirm', hi: 'पुष्टि कीजिए' })
  if (state.voice === 'error') return l(ERROR_LABELS[state.error ?? 'failed'])
  return line('speak')
}

function MicButton() {
  const { engine, state } = useVaani()
  const level = useLevel()
  const label = useStateLabel()
  const listening = state.voice === 'listening'
  const Icon = listening ? Square : state.voice === 'processing' ? LoaderCircle : Mic

  return (
    <div className="relative shrink-0">
      {listening && (
        <>
          <span aria-hidden="true" className="vaani-ring absolute inset-0 rounded-full bg-civic" />
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-civic/30 transition-transform duration-75"
            style={{ transform: `scale(${1 + level * 0.6})` }}
          />
        </>
      )}
      <button
        type="button"
        onClick={() => void engine.activate()}
        aria-label={label}
        data-state={state.voice}
        className={cn(
          'relative inline-flex size-20 items-center justify-center rounded-full shadow-lg ring-4 ring-background transition-colors',
          STATE_STYLES[state.voice].button,
        )}
      >
        <Icon className={cn('size-9', state.voice === 'processing' && 'animate-spin')} aria-hidden="true" />
      </button>
    </div>
  )
}

function ListeningBars() {
  return (
    <div aria-hidden="true" className="flex h-8 items-center gap-1 text-civic">
      {[0, 1, 2, 3, 4].map((bar) => (
        <span key={bar} className="vaani-bar h-full w-1.5 rounded-full bg-current" style={{ animationDelay: `${bar * 0.12}s` }} />
      ))}
    </div>
  )
}

function Conversation({ message, onDismiss }: { message: AssistantMessage | null; onDismiss: () => void }) {
  const { engine, state, l } = useVaani()
  const label = useStateLabel()
  const language = languageById(state.languageId)
  const { pending } = state
  const yes = prompt(state.languageId, 'yes').text
  const no = prompt(state.languageId, 'no').text

  return (
    <div
      data-state={state.voice}
      className={cn('max-h-[62dvh] overflow-y-auto rounded-2xl border-2 bg-background p-4 shadow-xl', STATE_STYLES[state.voice].card)}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-base font-semibold', STATE_STYLES[state.voice].badge)}>
            {state.voice === 'error' && state.error === 'noise' && <Ear className="size-5" aria-hidden="true" />}
            {state.voice === 'error' && state.error !== 'noise' && <TriangleAlert className="size-5" aria-hidden="true" />}
            {state.voice === 'processing' && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
            {label}
          </span>
          {state.voice === 'listening' && <ListeningBars />}
          {state.heardLanguages.length > 1 && <Tag tone="blue">{state.heardLanguages.join(' + ')}</Tag>}
        </div>
        <div className="flex items-center gap-1">
          {message && (
            <button
              type="button"
              onClick={() => void engine.repeat()}
              aria-label={l({ en: 'Hear it again', hi: 'फिर से सुनिए' })}
              className="inline-flex size-12 items-center justify-center rounded-full hover:bg-card"
            >
              <Volume2 className={cn('size-6', state.speaking && 'text-saffron')} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label={l({ en: 'Close', hi: 'बंद कीजिए' })}
            className="inline-flex size-12 items-center justify-center rounded-full hover:bg-card"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      {(state.interim || state.heard) && (
        <p className="mt-3 text-base text-muted-foreground">
          <span className="font-semibold">{l({ en: 'You said', hi: 'आपने कहा' })}: </span>
          <span dir="auto">{state.voice === 'listening' ? state.interim : state.heard}</span>
        </p>
      )}

      <div aria-live="polite">
        {message && (
          <div className={cn('mt-3 rounded-xl border-2 p-4', MESSAGE_TONES[message.tone])}>
            <p dir={language.rtl ? 'rtl' : 'ltr'} lang={language.id} className="text-xl font-medium leading-relaxed text-pretty">
              {message.text}
            </p>
            {message.text !== message.english && (
              <p lang="en" className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {message.english}
              </p>
            )}
          </div>
        )}
      </div>

      {pending && (
        <div className="mt-3 flex flex-col gap-3">
          {pending.lowConfidence && (
            <p className="flex items-center gap-2 text-base font-medium">
              <Ear className="size-5 shrink-0 text-warn" aria-hidden="true" />
              {l({ en: 'I am not fully sure I heard right. Please check.', hi: 'मुझे पूरा यक़ीन नहीं कि मैंने सही सुना। कृपया जाँच लीजिए।' })}
            </p>
          )}
          {pending.details.length > 0 && (
            <dl className="grid gap-2 sm:grid-cols-2">
              {pending.details.map((detail) => (
                <div key={`${detail.label.en}-${detail.value}`} className="rounded-xl bg-card px-3 py-2">
                  <dt className="text-sm text-muted-foreground">{l(detail.label)}</dt>
                  <dd dir="auto" className="text-lg font-semibold break-words">
                    {detail.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="grid grid-cols-2 gap-3">
            <BigButton tone="green" onClick={() => void engine.answer(true)}>
              <Check aria-hidden="true" />
              {yes}
            </BigButton>
            <BigButton tone="plain" onClick={() => void engine.answer(false)}>
              <X aria-hidden="true" />
              {no}
            </BigButton>
          </div>
        </div>
      )}
    </div>
  )
}

export function VoiceDock() {
  const { engine, state, l } = useVaani()
  const [typed, setTyped] = useState('')
  const [dismissed, setDismissed] = useState<AssistantMessage | null>(null)

  const busy = state.voice !== 'idle' || !!state.pending
  const visible = busy || (!!state.message && state.message !== dismissed)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!typed.trim()) return
    void engine.submitText(typed)
    setTyped('')
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3">
      <div className="mx-auto flex max-w-3xl flex-col gap-2 [&>*]:pointer-events-auto">
        {visible && (
          <Conversation
            message={state.message}
            onDismiss={() => {
              engine.cancel()
              engine.patch({ pending: null, highlight: null, voice: 'idle', error: null })
              setDismissed(state.message)
            }}
          />
        )}
        <div className="flex items-end gap-3">
          <form onSubmit={submit} className="flex min-w-0 flex-1 items-center gap-2 rounded-full border-2 border-input bg-background p-1.5 shadow-lg">
            <label htmlFor="vaani-typed" className="sr-only">
              {l({ en: 'Or type here', hi: 'या यहाँ लिखिए' })}
            </label>
            <input
              id="vaani-typed"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder={l({ en: 'Or type here', hi: 'या यहाँ लिखिए' })}
              autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-full bg-transparent px-4 text-lg outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              disabled={!typed.trim() || state.voice === 'processing'}
              aria-label={l({ en: 'Send', hi: 'भेजिए' })}
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-foreground text-background disabled:opacity-40"
            >
              <Send className="size-5" aria-hidden="true" />
            </button>
          </form>
          <MicButton />
        </div>
      </div>
    </div>
  )
}
