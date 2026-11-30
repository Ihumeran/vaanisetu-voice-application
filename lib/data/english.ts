export interface Phrase {
  native: string
  english: string
}

/** Everyday counter sentences that work even with no translation provider. */
export const PHRASEBOOK: Phrase[] = [
  { native: 'मुझे डॉक्टर से मिलना है', english: 'I need to see a doctor.' },
  { native: 'इसकी फ़ीस कितनी है?', english: 'How much is the fee?' },
  { native: 'मेरा फ़ॉर्म कहाँ जमा होगा?', english: 'Where do I submit my form?' },
  { native: 'कृपया धीरे बोलिए', english: 'Please speak slowly.' },
  { native: 'मुझे यह समझ नहीं आया', english: 'I did not understand this.' },
  { native: 'मुझे रसीद चाहिए', english: 'I need a receipt.' },
  { native: 'मेरी पेंशन नहीं आई', english: 'My pension has not come.' },
  { native: 'मुझे शिकायत करनी है', english: 'I want to file a complaint.' },
]

const simplify = (text: string) => text.normalize('NFC').replace(/[?.!,।]/g, '').replace(/\s+/g, ' ').trim()

export function fromPhrasebook(phrase: string) {
  const wanted = simplify(phrase)
  return PHRASEBOOK.find((entry) => simplify(entry.native) === wanted)?.english ?? null
}
