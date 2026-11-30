import { post } from '@/lib/client/api'
import type { Engine } from '@/lib/client/engine'
import { kindFromSpeech, newPost, POST_KINDS, type PostKind } from '@/lib/data/community'
import { fromPhrasebook } from '@/lib/data/english'
import { forumFor, LEGAL_NOTE, type Lawyer } from '@/lib/data/legal'
import { pensionSummary } from '@/lib/data/pension'
import { mapSummary } from '@/lib/data/places'
import { ISSUES, issueFromSpeech, newComplaintId, rationSummary, wantsComplaint } from '@/lib/data/ration'
import { GUIDES, guideSpeech, OTP_NOTE } from '@/lib/data/renewals'
import { analyse } from '@/lib/data/scam'
import { schemeSummary } from '@/lib/data/schemes'
import { intakeSpeech, newToken, tokenSpeech, workById } from '@/lib/data/tokens'
import { cardForRequest } from '@/lib/data/wallet'
import { sectionById } from '@/lib/sections'
import type { Bilingual, SectionId, Slots } from '@/lib/types'

// What each section says and does once a request is understood. Spoken requests
// and taps both come through here, so the two always behave the same way.

const join = (...parts: Bilingual[]): Bilingual => ({
  en: parts.map((part) => part.en).join(' '),
  hi: parts.map((part) => part.hi).join(' '),
})

const askFor = (engine: Engine, section: SectionId): Promise<void> => engine.say(sectionById(section).ask, { expectReply: true })

export async function tokenFlow(engine: Engine): Promise<void> {
  const { name, slots } = engine.get()
  const work = workById(slots.purpose)
  if (!work) return askFor(engine, 'tokens')
  if (!name) {
    return engine.say(
      { en: 'Please tell me your name for the form.', hi: 'फ़ॉर्म के लिए कृपया अपना नाम बताइए।' },
      { expectReply: true },
    )
  }
  return engine.confirmAction(
    intakeSpeech(name, work),
    [
      { label: { en: 'Name', hi: 'नाम' }, value: name },
      { label: { en: 'Work', hi: 'काम' }, value: work.title.en },
      { label: { en: 'Office', hi: 'दफ़्तर' }, value: work.office.en },
    ],
    async () => {
      const token = newToken(name, work)
      engine.patchData({ token })
      await engine.say(tokenSpeech(token), { tone: 'safe' })
    },
  )
}

export async function submitComplaint(engine: Engine): Promise<void> {
  const { issue, photo, note } = engine.get().data
  const label = ISSUES.find((item) => item.id === issue)?.label ?? ISSUES[0].label
  return engine.confirmAction(
    {
      en: `Your complaint: ${label.en}. ${photo ? 'One photo is attached.' : 'No photo is attached.'} Shall I record it?`,
      hi: `आपकी शिकायत: ${label.hi}। ${photo ? 'एक फ़ोटो जुड़ी है।' : 'कोई फ़ोटो नहीं जुड़ी है।'} क्या मैं इसे दर्ज कर दूँ?`,
    },
    [{ label: { en: 'Problem', hi: 'समस्या' }, value: label.en }],
    async () => {
      const id = newComplaintId()
      const { complaints } = engine.get().data
      engine.patchData({
        complaints: [{ id, issue, note, photo: photo ?? undefined, createdAt: Date.now() }, ...complaints],
        complaintOpen: false,
        photo: null,
        note: '',
      })
      const spoken = id.replace('-', ' ').split('').join(' ')
      await engine.say(
        {
          en: `Your complaint is recorded. The number is ${spoken}. Show this number and the photo at the ration office, or call the ration helpline 1967.`,
          hi: `आपकी शिकायत दर्ज हो गई है। नंबर है ${spoken}। यह नंबर और फ़ोटो राशन दफ़्तर में दिखाइए, या राशन हेल्पलाइन 1967 पर फ़ोन कीजिए।`,
        },
        { tone: 'safe' },
      )
    },
  )
}

export async function publishPost(engine: Engine, kind?: PostKind): Promise<void> {
  const { postDraft, postVideo } = engine.get().data
  const text = postDraft.trim()
  if (!text) return askFor(engine, 'community')
  const chosen = kind ?? kindFromSpeech(text)
  return engine.confirmAction(
    {
      en: `Your post, as ${POST_KINDS[chosen].en}: ${text}. ${postVideo ? 'One video is attached.' : ''} Shall I post it for everyone to see?`,
      hi: `आपकी पोस्ट, ${POST_KINDS[chosen].hi} के रूप में: ${text}। ${postVideo ? 'एक वीडियो जुड़ा है।' : ''} क्या मैं इसे सबके देखने के लिए पोस्ट कर दूँ?`,
    },
    [{ label: { en: 'Your post', hi: 'आपकी पोस्ट' }, value: text }],
    async () => {
      const { posts } = engine.get().data
      const author = engine.get().name ?? 'You'
      engine.patchData({ posts: [newPost(author, text, chosen, postVideo ?? undefined), ...posts], postDraft: '', postVideo: null })
      await engine.say(
        { en: 'Your post is on the community feed. Neighbours can now vote for it.', hi: 'आपकी पोस्ट समुदाय मंच पर आ गई है। अब पड़ोसी इसे वोट दे सकते हैं।' },
        { tone: 'safe' },
      )
    },
  )
}

export async function prepareCase(engine: Engine, facts: string): Promise<void> {
  const forum = forumFor(facts)
  engine.patchData({ facts, forumId: forum.id, formalFacts: null, drafting: true })
  const drafted = post<{ text: string | null }>('/api/draft', { facts, forum: forum.name.en }).then((result) => {
    // A newer account of the facts may have replaced this one while the draft was being written.
    if (engine.get().data.facts === facts) engine.patchData({ formalFacts: result?.text ?? null, drafting: false })
  })
  await engine.say(
    join(
      {
        en: `From what you told me, this is a matter for the ${forum.name.en}. ${forum.limit.en}. ${forum.fee.en}. There are ${forum.steps.length} steps on the screen. First: ${forum.steps[0].en}`,
        hi: `आपकी बात से यह ${forum.name.hi} का मामला लगता है। ${forum.limit.hi}। ${forum.fee.hi}। स्क्रीन पर ${forum.steps.length} कदम हैं। पहला: ${forum.steps[0].hi}`,
      },
      {
        en: 'I have written a first draft below.',
        hi: 'मैंने नीचे पहला मसौदा लिख दिया है।',
      },
      LEGAL_NOTE,
    ),
  )
  await drafted
}

export async function requestLawyer(engine: Engine, lawyer: Lawyer): Promise<void> {
  const fee = lawyer.consultFee === 0 ? { en: 'free', hi: 'मुफ़्त' } : { en: `${lawyer.consultFee} rupees`, hi: `${lawyer.consultFee} रुपये` }
  return engine.confirmAction(
    {
      en: `Ask ${lawyer.name} to take your case? The first meeting is ${fee.en}, and each hearing is ${lawyer.hearingFee} rupees. Your case facts will be shared with this lawyer.`,
      hi: `क्या ${lawyer.name} से आपका केस लेने को कहूँ? पहली मुलाक़ात ${fee.hi} है, और हर सुनवाई ${lawyer.hearingFee} रुपये। आपके केस की जानकारी इस वकील को दी जाएगी।`,
    },
    [
      { label: { en: 'Lawyer', hi: 'वकील' }, value: lawyer.name },
      { label: { en: 'Each hearing', hi: 'हर सुनवाई' }, value: `₹${lawyer.hearingFee}` },
    ],
    async () => {
      const { lawyerRequests } = engine.get().data
      engine.patchData({ lawyerRequests: [...lawyerRequests, lawyer.id] })
      await engine.say(
        {
          en: `Your request to ${lawyer.name} is saved. Agree the fee in writing before you pay anything.`,
          hi: `${lawyer.name} को आपका अनुरोध सहेज लिया गया है। कुछ भी देने से पहले फ़ीस लिखित में तय कीजिए।`,
        },
        { tone: 'safe' },
      )
    },
  )
}

export async function translatePhrase(engine: Engine, phrase: string): Promise<void> {
  engine.patchData({ phrase, english: null, translating: true })
  const result = await post<{ text: string | null }>('/api/translate', { phrase, lang: engine.get().languageId })
  const english = result?.text ?? fromPhrasebook(phrase)
  engine.patchData({ english, translating: false })
  if (!english) {
    return engine.say({
      en: 'I cannot translate new sentences right now. Tap one of the ready sentences below to practise.',
      hi: 'मैं अभी नए वाक्य का अनुवाद नहीं कर पा रही। अभ्यास के लिए नीचे दिए तैयार वाक्यों में से कोई दबाइए।',
    })
  }
  await engine.say({ en: 'In English, you say:', hi: 'अंग्रेज़ी में ऐसे कहते हैं:' }, { tone: 'safe' })
  await engine.sayEnglish(english)
}

export async function checkScam(engine: Engine, text: string): Promise<void> {
  const verdict = analyse(text)
  engine.patchData({ scamText: text, verdict })
  return engine.say(verdict.message, { tone: verdict.level === 'danger' ? 'alert' : verdict.level === 'caution' ? 'warn' : 'safe' })
}

export async function respond(engine: Engine, section: SectionId, utterance: string, said: Slots): Promise<void> {
  const { slots, data } = engine.get()

  switch (section) {
    case 'tokens':
      return tokenFlow(engine)

    case 'schemes': {
      const summary = schemeSummary(slots, data.have)
      return engine.say(summary.message, { expectReply: summary.ask, tone: summary.ask ? 'info' : 'safe' })
    }

    case 'renewals': {
      if (!slots.document) return askFor(engine, 'renewals')
      return engine.say(join(guideSpeech(GUIDES[slots.document]), OTP_NOTE))
    }

    case 'wallet': {
      const id = cardForRequest(said, data.cards)
      const card = data.cards.find((item) => item.id === id)
      if (!card) return askFor(engine, 'wallet')
      engine.patchData({ shownCard: card.id, unmasked: false })
      return engine.say(
        {
          en: `Showing your ${card.title.en}. All digits are hidden except the last four. Tap the eye button only if the officer needs the full number.`,
          hi: `आपका ${card.title.hi} दिखा रही हूँ। आख़िरी चार को छोड़कर सभी अंक छिपे हैं। अधिकारी को पूरा नंबर चाहिए तभी आँख वाला बटन दबाइए।`,
        },
        { tone: 'safe' },
      )
    }

    case 'ration': {
      if (wantsComplaint(utterance)) {
        engine.patchData({ complaintOpen: true, issue: issueFromSpeech(utterance), note: utterance })
      }
      const summary = rationSummary(slots, engine.get().data.complaintOpen)
      return engine.say(summary.message, { expectReply: summary.ask })
    }

    case 'community': {
      if (!said.text) return askFor(engine, 'community')
      engine.patchData({ postDraft: said.text })
      return publishPost(engine)
    }

    case 'map': {
      const summary = mapSummary(slots, new Date())
      if (!summary) return askFor(engine, 'map')
      engine.patchData({ placeId: summary.placeId })
      return engine.say(summary.message)
    }

    case 'legal':
      return said.text ? prepareCase(engine, said.text) : askFor(engine, 'legal')

    case 'pension':
      return engine.say(pensionSummary(said.month, new Date(), data.bills))

    case 'english':
      return said.text ? translatePhrase(engine, said.text) : askFor(engine, 'english')

    case 'scam':
      return said.text ? checkScam(engine, said.text) : askFor(engine, 'scam')
  }
}
