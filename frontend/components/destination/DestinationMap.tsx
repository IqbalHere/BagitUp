'use client'

import { useState } from 'react'

interface Attraction {
  name: string
  description?: string
  imageUrl?: string
}

interface DestinationMapProps {
  city: string
  country?: string
  attractions?: Attraction[]
}

type MapType = 'm' | 'k' | 'p' // m = roadmap, k = satellite, p = terrain

export default function DestinationMap({ city, country, attractions = [] }: DestinationMapProps) {
  const fullCityLocation = country ? `${city}, ${country}` : city
  const [selectedPlace, setSelectedPlace] = useState<string>(fullCityLocation)
  const [activeLabel, setActiveLabel] = useState<string>(city)
  const [mapType, setMapType] = useState<MapType>('m')
  const [zoom, setZoom] = useState<number>(13)
  const [isLoaded, setIsLoaded] = useState<boolean>(false)

  const handleSelectPlace = (placeName: string, label: string, customZoom = 15) => {
    const query = `${placeName}, ${city}`
    setSelectedPlace(query)
    setActiveLabel(label)
    setZoom(customZoom)
    setIsLoaded(false)
  }

  const handleResetCity = () => {
    setSelectedPlace(fullCityLocation)
    setActiveLabel(city)
    setZoom(13)
    setIsLoaded(false)
  }

  const googleMapsUrl = `https://maps.google.com/maps?q=${encodeURIComponent(selectedPlace)}&t=${mapType}&z=${zoom}&ie=UTF8&iwloc=&output=embed`
  const externalMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedPlace)}`
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedPlace)}`

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl" aria-hidden="true">🗺️</span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Exact Location & Live Map
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            Interactive map of {city} with pinpoint navigation for top landmarks
          </p>
        </div>

        {/* View mode buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start sm:self-auto border border-slate-200/60 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setMapType('m')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mapType === 'm'
                ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            🗺️ Map
          </button>
          <button
            type="button"
            onClick={() => setMapType('k')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mapType === 'k'
                ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            🛰️ Satellite
          </button>
          <button
            type="button"
            onClick={() => setMapType('p')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mapType === 'p'
                ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            ⛰️ Terrain
          </button>
        </div>
      </div>

      {/* Quick Jump Landmark Pills */}
      {attractions.length > 0 && (
        <div className="mb-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            Click to pinpoint landmark on map:
          </p>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            <button
              type="button"
              onClick={handleResetCity}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                activeLabel === city
                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:border-teal-400'
              }`}
            >
              📍 All {city}
            </button>
            {attractions.map((attraction, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectPlace(attraction.name, attraction.name, 16)}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  activeLabel === attraction.name
                    ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:border-teal-400'
                }`}
              >
                🏛️ {attraction.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Map Frame Container */}
      <div className="relative w-full h-80 sm:h-96 md:h-[440px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shadow-inner group">
        {/* Loading overlay */}
        {!isLoaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur-xs">
            <div className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold">
              <span className="w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
              Loading map for {activeLabel}...
            </div>
          </div>
        )}

        <iframe
          key={`${selectedPlace}-${mapType}-${zoom}`}
          title={`Map of ${selectedPlace}`}
          src={googleMapsUrl}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setIsLoaded(true)}
          className="w-full h-full filter contrast-[1.02]"
        />

        {/* Floating Zoom Controls */}
        <div className="absolute right-4 bottom-4 z-20 flex flex-col gap-1.5 bg-white/95 dark:bg-slate-900/95 p-1 rounded-xl shadow-md border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(z + 1, 19))}
            className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-base"
            title="Zoom In"
            aria-label="Zoom in"
          >
            +
          </button>
          <div className="h-px bg-slate-200 dark:bg-slate-700" />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(z - 1, 4))}
            className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-base"
            title="Zoom Out"
            aria-label="Zoom out"
          >
            −
          </button>
        </div>
      </div>

      {/* Bottom Footer Bar with External Action Links */}
      <div className="mt-4 pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-medium truncate">
          <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse flex-shrink-0" />
          <span>Active Location:</span>
          <span className="font-bold text-slate-900 dark:text-white truncate">
            {activeLabel} {country ? `(${country})` : ''}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 font-bold border border-teal-200/80 dark:border-teal-800 transition-colors"
          >
            🚗 Directions
          </a>
          <a
            href={externalMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold border border-slate-200 dark:border-slate-700 transition-colors"
          >
            🧭 Open in Google Maps ↗
          </a>
        </div>
      </div>
    </div>
  )
}
