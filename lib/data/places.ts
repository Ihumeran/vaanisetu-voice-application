import type { Bilingual, Slots } from '@/lib/types'

export type PlaceType = NonNullable<Slots['placeType']>

export const PLACE_TYPES: Record<PlaceType, { label: Bilingual; color: string }> = {
  meseva: { label: { en: 'Me Seva', hi: 'मी सेवा' }, color: '#E85D04' },
  aadhaar: { label: { en: 'Aadhaar centre', hi: 'आधार केंद्र' }, color: '#F77F00' },
  office: { label: { en: 'Govt office', hi: 'सरकारी दफ़्तर' }, color: '#15803D' },
  police: { label: { en: 'Police', hi: 'थाना' }, color: '#B91C1C' },
  court: { label: { en: 'Court', hi: 'अदालत' }, color: '#1D4ED8' },
  lawyer: { label: { en: 'Lawyer', hi: 'वकील' }, color: '#102A43' },
}

export interface Service {
  name: Bilingual
  /** Purpose id this service fulfils, so a spoken request can find its fee. */
  work?: string
  fee: number
  charge: number
}

export interface Place {
  id: string
  type: PlaceType
  name: Bilingual
  address: string
  lat: number
  lng: number
  /** Opening and closing hour in India time; 0 and 24 for always open. */
  opens: number
  closes: number
  /** 0 = Sunday. */
  days: number[]
  phone?: string
  services: Service[]
}

const WEEKDAYS = [1, 2, 3, 4, 5, 6]
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]

const service = (en: string, hi: string, fee: number, charge: number, work?: string): Service => ({
  name: { en, hi },
  work,
  fee,
  charge,
})

const CERTIFICATES: Service[] = [
  service('Income certificate', 'आय प्रमाण पत्र', 35, 10, 'Income certificate'),
  service('Caste certificate', 'जाति प्रमाण पत्र', 35, 10, 'Caste certificate'),
  service('Residence certificate', 'निवास प्रमाण पत्र', 35, 10, 'Residence certificate'),
  service('Birth certificate copy', 'जन्म प्रमाण पत्र की प्रति', 20, 10, 'Birth certificate'),
  service('Land record copy', 'ज़मीन के रिकॉर्ड की प्रति', 25, 10, 'Land record'),
]

/** Sample area used for the demo: central Hyderabad. */
export const HERE = { lat: 17.4374, lng: 78.4482, label: { en: 'You are here (sample: Ameerpet)', hi: 'आप यहाँ हैं (नमूना: अमीरपेट)' } }

export const PLACES: Place[] = [
  { id: 'meseva-ameerpet', type: 'meseva', name: { en: 'Me Seva Centre, Ameerpet', hi: 'मी सेवा केंद्र, अमीरपेट' }, address: 'Near Ameerpet Metro, Hyderabad', lat: 17.4359, lng: 78.4448, opens: 9, closes: 19, days: WEEKDAYS, phone: '1100', services: CERTIFICATES },
  { id: 'meseva-secunderabad', type: 'meseva', name: { en: 'Me Seva Centre, Secunderabad', hi: 'मी सेवा केंद्र, सिकंदराबाद' }, address: 'SD Road, Secunderabad', lat: 17.4399, lng: 78.4983, opens: 9, closes: 18, days: WEEKDAYS, phone: '1100', services: CERTIFICATES },
  { id: 'aadhaar-madhapur', type: 'aadhaar', name: { en: 'Aadhaar Seva Kendra, Madhapur', hi: 'आधार सेवा केंद्र, माधापुर' }, address: 'Hitech City Road, Madhapur', lat: 17.4483, lng: 78.3915, opens: 9, closes: 17, days: EVERY_DAY, phone: '1947', services: [service('Name or address update', 'नाम या पता अपडेट', 75, 0), service('Fingerprint or photo update', 'उँगली की छाप या फ़ोटो अपडेट', 125, 0), service('New Aadhaar enrolment', 'नया आधार नामांकन', 0, 0)] },
  { id: 'tahsil-khairatabad', type: 'office', name: { en: 'Tahsildar Office, Khairatabad', hi: 'तहसील दफ़्तर, खैरताबाद' }, address: 'Khairatabad Main Road, Hyderabad', lat: 17.4126, lng: 78.4612, opens: 10, closes: 17, days: WEEKDAYS, services: [service('Pension application', 'पेंशन आवेदन', 0, 0, 'Pension application'), service('Land record correction', 'ज़मीन रिकॉर्ड सुधार', 0, 0), service('Ration card application', 'राशन कार्ड आवेदन', 0, 0, 'Ration card')] },
  { id: 'police-punjagutta', type: 'police', name: { en: 'Punjagutta Police Station', hi: 'पंजागुट्टा थाना' }, address: 'Punjagutta Cross Roads, Hyderabad', lat: 17.4254, lng: 78.4505, opens: 0, closes: 24, days: EVERY_DAY, phone: '112', services: [service('Give a complaint or FIR', 'शिकायत या एफ़आईआर देना', 0, 0), service('Copy of your FIR', 'अपनी एफ़आईआर की प्रति', 0, 0)] },
  { id: 'police-cyber', type: 'police', name: { en: 'Cyber Crime Police Station', hi: 'साइबर अपराध थाना' }, address: 'Basheerbagh, Hyderabad', lat: 17.401, lng: 78.476, opens: 0, closes: 24, days: EVERY_DAY, phone: '1930', services: [service('Report online fraud', 'ऑनलाइन ठगी की शिकायत', 0, 0)] },
  { id: 'court-civil', type: 'court', name: { en: 'City Civil Court', hi: 'सिटी सिविल अदालत' }, address: 'Purani Haveli, Hyderabad', lat: 17.3665, lng: 78.479, opens: 10, closes: 17, days: WEEKDAYS, services: [service('Certified copy of an order', 'आदेश की प्रमाणित प्रति', 20, 0), service('Free legal aid desk', 'मुफ़्त कानूनी सहायता डेस्क', 0, 0)] },
  { id: 'court-consumer', type: 'court', name: { en: 'District Consumer Commission', hi: 'ज़िला उपभोक्ता आयोग' }, address: 'Nampally, Hyderabad', lat: 17.39, lng: 78.468, opens: 10, closes: 17, days: WEEKDAYS, phone: '1915', services: [service('Complaint for a claim up to ₹5 lakh', '₹5 लाख तक के दावे की शिकायत', 0, 0), service('Complaint for a claim of ₹5 to 10 lakh', '₹5 से 10 लाख के दावे की शिकायत', 200, 0)] },
  { id: 'lawyer-reddy', type: 'lawyer', name: { en: 'Adv. Kavitha Reddy (chamber)', hi: 'अधिवक्ता कविता रेड्डी (चैंबर)' }, address: 'Nampally Court Complex, Hyderabad', lat: 17.3921, lng: 78.4702, opens: 10, closes: 18, days: WEEKDAYS, services: [service('First consultation', 'पहली सलाह', 300, 0)] },
  { id: 'lawyer-qureshi', type: 'lawyer', name: { en: 'Adv. Imran Qureshi (chamber)', hi: 'अधिवक्ता इमरान क़ुरैशी (चैंबर)' }, address: 'Himayatnagar, Hyderabad', lat: 17.4018, lng: 78.4853, opens: 11, closes: 19, days: WEEKDAYS, services: [service('First consultation', 'पहली सलाह', 0, 0)] },
]

export const placeById = (id: string | null) => PLACES.find((place) => place.id === id)

export function distanceKm(place: { lat: number; lng: number }) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180
  const dLat = radians(place.lat - HERE.lat)
  const dLng = radians(place.lng - HERE.lng)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(HERE.lat)) * Math.cos(radians(place.lat)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

const INDIA_OFFSET_MINUTES = 330

export function isOpenNow(place: Place, now: Date) {
  const india = new Date(now.getTime() + (INDIA_OFFSET_MINUTES + now.getTimezoneOffset()) * 60_000)
  const hour = india.getHours() + india.getMinutes() / 60
  return place.days.includes(india.getDay()) && hour >= place.opens && hour < place.closes
}

export function placesOfType(type: PlaceType | undefined) {
  return PLACES.filter((place) => !type || place.type === type).sort((a, b) => distanceKm(a) - distanceKm(b))
}

export const payable = (item: Service) => item.fee + item.charge

export function serviceFor(place: Place, work: string | undefined) {
  return work ? place.services.find((item) => item.work === work) : undefined
}

export const rupeesText = (amount: number): Bilingual =>
  amount === 0 ? { en: 'free', hi: 'मुफ़्त' } : { en: `${amount} rupees`, hi: `${amount} रुपये` }

export function mapSummary(slots: Slots, now: Date): { message: Bilingual; placeId: string | null } | null {
  if (!slots.placeType) return null
  const place = placesOfType(slots.placeType)[0]
  if (!place) return null
  const km = distanceKm(place).toFixed(1)
  const open = isOpenNow(place, now)
  const en = [`The nearest is ${place.name.en}, ${km} kilometres away. It is ${open ? 'open now' : 'closed now'}.`]
  const hi = [`सबसे नज़दीक ${place.name.hi} है, ${km} किलोमीटर दूर। यह अभी ${open ? 'खुला' : 'बंद'} है।`]
  const wanted = serviceFor(place, slots.purpose) ?? place.services[0]
  if (wanted) {
    const total = rupeesText(payable(wanted))
    en.push(`${wanted.name.en}: you pay ${total.en}.`)
    hi.push(`${wanted.name.hi}: आपको ${total.hi} देने हैं।`)
  }
  return { placeId: place.id, message: { en: en.join(' '), hi: hi.join(' ') } }
}
