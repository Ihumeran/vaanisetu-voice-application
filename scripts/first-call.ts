// VaaniSetu first call: one real Sarvam AI Text-to-Speech request.
// Docs: https://docs.sarvam.ai/api/getting-started/welcome
//
//   pnpm first-call            (node scripts/first-call.ts, Node 22.18+)
//
// Reads keys from the environment, then .env.development.local, .env.local, .env.
// On a 429, an invalid/expired key, or a missing key it falls through to the
// next configured provider and finally to a labelled offline mock.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SarvamAIClient } from 'sarvamai'
import { fetchOrThrow, withFallback } from '../lib/providers/fallback.ts'

for (const file of ['.env.development.local', '.env.local', '.env']) {
  if (existsSync(file)) process.loadEnvFile(file)
}

const HINDI = 'नमस्ते! वाणीसेतु में आपका स्वागत है। बोलती भाषा, बदलता भारत।'
const ENGLISH = 'Namaste! Welcome to VaaniSetu. One voice, every right.'

interface Speech {
  audio: Buffer
  extension: string
  text: string
  requestId?: string | null
  note?: string
}

function mockTone(): Buffer {
  const sampleRate = 16000
  const samples = sampleRate * 0.6
  const data = Buffer.alloc(samples * 2)
  for (let i = 0; i < samples; i++) {
    const envelope = Math.min(1, i / 800, (samples - i) / 800)
    data.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 523.25 * i) / sampleRate) * 9000 * envelope), i * 2)
  }
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(sampleRate * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  return Buffer.concat([header, data])
}

async function main() {
const result = await withFallback<Speech>(
  [
    {
      name: 'sarvam',
      key: process.env.SARVAM_API_KEY,
      run: async () => {
        const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY! })
        const response = await client.textToSpeech.convert({
          text: HINDI,
          language_code: 'hi-IN',
          model: 'bulbul:v3',
        })
        return {
          audio: Buffer.from(response.audios.join(''), 'base64'),
          extension: 'wav',
          text: HINDI,
          requestId: response.request_id,
        }
      },
    },
    {
      name: 'deepgram',
      key: process.env.DEEPGRAM_API_KEY,
      run: async (signal) => {
        const response = await fetchOrThrow('https://api.deepgram.com/v1/speak?model=aura-2-thalia-en', {
          method: 'POST',
          signal,
          headers: {
            Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text: ENGLISH }),
        })
        return {
          audio: Buffer.from(await response.arrayBuffer()),
          extension: 'mp3',
          text: ENGLISH,
          note: 'English voice only; Deepgram has no Indian-language TTS.',
        }
      },
    },
    {
      name: 'mock',
      run: async () => ({
        audio: mockTone(),
        extension: 'wav',
        text: HINDI,
        note: 'Offline placeholder tone. No provider was called successfully.',
      }),
    },
  ],
  {
    onAttempt: (attempt) => {
      const outcome = attempt.ok
        ? `ok in ${attempt.ms}ms`
        : `${attempt.reason}${attempt.status ? ` (HTTP ${attempt.status})` : ''}${attempt.message ? ` - ${attempt.message}` : ''}`
      console.log(`  ${attempt.ok ? '✓' : '✗'} ${attempt.provider.padEnd(9)} ${outcome}`)
    },
  },
)

const directory = resolve('output')
mkdirSync(directory, { recursive: true })
const file = resolve(directory, `first-call-${result.provider}.${result.value.extension}`)
writeFileSync(file, result.value.audio)

console.log('')
console.log(`provider   : ${result.provider}${result.degraded ? ' (fallback)' : ''}`)
if (result.value.requestId) console.log(`request_id : ${result.value.requestId}`)
console.log(`text       : ${result.value.text}`)
console.log(`audio      : ${file} (${result.value.audio.length} bytes)`)
if (result.value.note) console.log(`note       : ${result.value.note}`)
if (result.provider === 'mock') {
  console.log('\nMOCK MODE: no provider key was configured successfully; no real API call completed.')
}
}

void main().catch((error: unknown) => {
  console.error('First-call test failed:', error instanceof Error ? error.message : 'Unknown error')
  process.exitCode = 1
})
