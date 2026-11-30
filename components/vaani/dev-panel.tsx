'use client'

import { useState, useSyncExternalStore } from 'react'

import { useStatus, useVaani } from '@/components/vaani/provider'
import { BigButton, Modal, Tag } from '@/components/vaani/ui'
import { getOverrides, getServerOverrides, setOverrides, subscribeOverrides } from '@/lib/client/api'

const VOICE_FALLBACK = 'ALT_INDIAN_VOICE_FALLBACK'
const VOICE_CHOICES = ['browser', 'deepgram', 'gradium']

const CAPABILITIES = [
  { id: 'stt', label: 'Speech to text', off: 'browser recogniser' },
  { id: 'tts', label: 'Text to speech', off: 'browser voice' },
  { id: 'understand', label: 'Understanding', off: 'built-in rules' },
  { id: 'translate', label: 'Translation', off: 'Hindi and English only' },
] as const

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-3">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1 size-5 accent-[var(--saffron)]" />
      <span className="flex flex-col">
        <span className="text-base font-semibold">{label}</span>
        <span className="text-sm text-muted-foreground">{hint}</span>
      </span>
    </label>
  )
}

function KeyForm({ names, onSaved }: { names: string[]; onSaved: () => void }) {
  const status = useStatus()
  const saved = useSyncExternalStore(subscribeOverrides, getOverrides, getServerOverrides)
  const [draft, setDraft] = useState(saved)

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setOverrides(draft)
        onSaved()
      }}
    >
      {names.map((name) => {
        const source = status?.keys[name] ?? 'missing'
        return (
          <div key={name} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`key-${name}`} className="font-mono text-sm font-semibold">
                {name}
              </label>
              <Tag tone={source === 'missing' ? 'muted' : source === 'env' ? 'green' : 'blue'}>
                {source === 'env' ? 'from .env' : source === 'override' ? 'override' : 'not set'}
              </Tag>
            </div>
            {name === VOICE_FALLBACK ? (
              <select
                id={`key-${name}`}
                value={draft[name] ?? ''}
                onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
                className="h-12 rounded-xl border-2 border-input bg-background px-3 text-base"
              >
                <option value="">Use .env value</option>
                {VOICE_CHOICES.map((choice) => (
                  <option key={choice} value={choice}>
                    {choice}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={`key-${name}`}
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={draft[name] ?? ''}
                onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
                placeholder="Paste a key to override for this browser tab"
                className="h-12 rounded-xl border-2 border-input bg-background px-3 font-mono text-sm"
              />
            )}
          </div>
        )
      })}
      <div className="grid grid-cols-2 gap-3">
        <BigButton type="submit" tone="blue">
          Save overrides
        </BigButton>
        <BigButton
          tone="plain"
          onClick={() => {
            setDraft({})
            setOverrides({})
          }}
        >
          Clear
        </BigButton>
      </div>
    </form>
  )
}

export function DevPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { engine, state } = useVaani()
  const status = useStatus()

  return (
    <Modal open={open} onClose={onClose} title="Developer settings">
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold">Providers in use</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {CAPABILITIES.map((capability) => {
              const live = status?.capabilities[capability.id]
              return (
                <li key={capability.id} className="flex items-center justify-between gap-2 rounded-xl border bg-card px-3 py-2">
                  <span className="text-base">{capability.label}</span>
                  <Tag tone={live ? 'green' : 'amber'}>{live ? 'provider' : capability.off}</Tag>
                </li>
              )
            })}
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground">
            With no key the app still works: the browser listens and speaks, and built-in rules understand requests. A 429 or an invalid key moves
            to the next provider automatically. Run <code className="font-mono">pnpm first-call</code> for one standalone Sarvam request.
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold">Test controls</h3>
          <Toggle
            label="Hands-free conversation"
            hint="Listen again automatically after VaaniSetu asks a question."
            checked={state.handsFree}
            onChange={(handsFree) => engine.patch({ handsFree })}
          />
          <Toggle
            label="Simulate a noisy room"
            hint="The next time you tap the microphone, listening pauses and asks you to come closer."
            checked={state.simulateNoise}
            onChange={(simulateNoise) => engine.patch({ simulateNoise })}
          />
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold">API keys</h3>
          {status?.overridesAllowed === false ? (
            <p className="rounded-xl border bg-card p-3 text-base">
              Overrides are turned off in production. Set keys as environment variables in the project settings.
            </p>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Keys are read from the environment. Overrides typed here stay in this browser tab only and are never written to source files.
              </p>
              {status && <KeyForm names={Object.keys(status.keys)} onSaved={onClose} />}
            </>
          )}
        </section>

        {state.attempts.length > 0 && (
          <section className="flex flex-col gap-3">
            <h3 className="text-lg font-semibold">Last understanding call</h3>
            <p className="text-base">
              Answered by <span className="font-mono font-semibold">{state.source}</span>
            </p>
            <ul className="flex flex-col gap-1.5 font-mono text-sm">
              {state.attempts.map((attempt, index) => (
                <li key={`${attempt.provider}-${index}`} className="flex flex-wrap items-center gap-2 rounded-lg bg-card px-3 py-2">
                  <span className="font-semibold">{attempt.provider}</span>
                  <Tag tone={attempt.ok ? 'green' : 'amber'}>{attempt.ok ? `ok ${attempt.ms}ms` : attempt.reason}</Tag>
                  {attempt.status && <span>HTTP {attempt.status}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Modal>
  )
}
