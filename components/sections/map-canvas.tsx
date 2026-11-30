'use client'

import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import type { Place } from '@/lib/data/places'

function MapFocus({ selected }: { selected?: Place }) {
  const map = useMap()
  useEffect(() => { if (selected) map.flyTo([selected.lat, selected.lng], 14, { duration: 0.5 }) }, [map, selected])
  return null
}

export function MapCanvas({ places, selectedId, onSelect }: { places: Place[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const selected = places.find((place) => place.id === selectedId)
  return <div className="overflow-hidden rounded-xl border" aria-label="Map showing sample public service locations"><MapContainer center={[17.4374, 78.4482]} zoom={12} scrollWheelZoom={false} className="h-80 w-full"><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><MapFocus selected={selected} />{places.map((place) => <CircleMarker key={place.id} center={[place.lat, place.lng]} radius={selectedId === place.id ? 10 : 7} pathOptions={{ color: place.type === 'police' ? '#b91c1c' : place.type === 'court' ? '#1d4ed8' : place.type === 'office' ? '#15803d' : '#e85d04', fillOpacity: 0.85 }} eventHandlers={{ click: () => onSelect(place.id) }}><Popup><strong>{place.name.en}</strong><br />{place.address}<br /><button type="button" onClick={() => onSelect(place.id)}>Select location</button></Popup></CircleMarker>)}</MapContainer></div>
}
