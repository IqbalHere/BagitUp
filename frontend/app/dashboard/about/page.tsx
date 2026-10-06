'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTrip } from '@/lib/context/TripContext'
import Image from 'next/image'
import Link from 'next/link'
import DestinationMap from '@/components/destination/DestinationMap'

/* ── Types ────────────────────────────────────────────────────── */
interface PexelsPhoto {
  id:              number
  alt:             string
  url:             string
  src:             { large2x: string; large: string; medium: string }
  photographer:    string
  photographerUrl: string
}

interface Attraction {
  name:        string
  description: string
  imageUrl?:   string
}

interface CityInfo {
  destination:    string
  country:        string
  overview:       string
  bestTime:       string
  currency:       string
  language:       string
  weatherSummary: string
  attractions:    Attraction[]
  localFood:      string[]
  safetyTips:     string[]
  transportTips:  string[]
  photos:         PexelsPhoto[]
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

/* ── Photo Gallery / Carousel ─────────────────────────────────── */
function PhotoGallery({ photos, city }: { photos: PexelsPhoto[]; city: string }) {
  const [active, setActive] = useState(0)
  const [errorMap, setErrorMap] = useState<Record<number, boolean>>({})

  const prev = useCallback(() => setActive((i) => (i - 1 + photos.length) % photos.length), [photos.length])
  const next = useCallback(() => setActive((i) => (i + 1) % photos.length), [photos.length])

  useEffect(() => {
    if (!photos.length) return
    const id = setInterval(next, 5000)
    return () => clearInterval(id)
  }, [next, photos.length])

  if (!photos.length) {
    return (
      <div className="relative w-full h-64 sm:h-80 md:h-96 rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
        <div className="text-center text-slate-400">
          <div className="text-5xl mb-2">🏙️</div>
          <p className="text-sm font-semibold">Exploring {city}</p>
        </div>
      </div>
    )
  }

  const currentPhoto = photos[active]
  const isFailed = errorMap[active]
  const reliableFallback = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1400&q=80'
  const photoSrc = isFailed
    ? reliableFallback
    : (currentPhoto?.src?.large || currentPhoto?.src?.medium || currentPhoto?.src?.large2x || reliableFallback)

  return (
    <div className="relative w-full h-64 sm:h-80 md:h-[440px] rounded-3xl overflow-hidden shadow-lg border border-slate-200/80 dark:border-slate-800 group bg-slate-100 dark:bg-slate-800">
      {/* Slides */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="absolute inset-0"
        >
          <Image
            src={photoSrc}
            alt={currentPhoto?.alt || `${city} photo`}
            fill
            unoptimized={true}
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 85vw"
            priority={active === 0}
            onError={() => {
              setErrorMap((prev) => ({ ...prev, [active]: true }))
            }}
          />

          {/* Clean dark bottom gradient for caption readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

          {/* Photo caption & credit pill */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between flex-wrap gap-2 text-white text-xs font-semibold">
            <span className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 truncate max-w-xs sm:max-w-md">
              📍 {currentPhoto?.alt || city} • 📸 {currentPhoto?.photographer || 'Travel Community'}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20">
              {active + 1} / {photos.length}
            </span>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Prev / Next controls */}
      {photos.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center text-lg font-bold opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
            aria-label="Previous photo"
          >
            ‹
          </button>
          <button
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center text-lg font-bold opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
            aria-label="Next photo"
          >
            ›
          </button>
        </>
      )}
    </div>
  )
}

/* ── Canva Pill Badge ── */
function InfoPill({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  return (
    <div className={`p-4 rounded-2xl border ${color} flex items-start gap-3 transition-transform hover:-translate-y-0.5 duration-150`}>
      <span className="text-2xl flex-shrink-0" aria-hidden="true">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">{value}</p>
      </div>
    </div>
  )
}

/* ── Section Title ── */
function SectionTitle({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-xl flex-shrink-0">
        {icon}
      </div>
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{subtitle}</p>}
      </div>
    </div>
  )
}

export default function AboutPage() {
  const { trip, getCachedCityInfo, setCachedCityInfo } = useTrip()
  
  // Initialize with session cache if available
  const initialCache = getCachedCityInfo()
  const [cityInfo, setCityInfo] = useState<CityInfo | null>(initialCache)
  const [loading, setLoading] = useState(!initialCache)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!trip?.destination) return

    // If already in session cache for current trip, lock and do NOT refetch
    const cached = getCachedCityInfo()
    if (cached) {
      setCityInfo(cached)
      setLoading(false)
      return
    }

    const ctrl = new AbortController()

    const fetchCity = async () => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams({
          city: trip.destination,
          groupType: trip.groupType || 'solo',
          startDate: trip.startDate || '',
          endDate: trip.endDate || '',
        })
        const res = await fetch(`/api/city-info?${params}`, { signal: ctrl.signal })
        if (!res.ok) throw new Error(`Could not load details for ${trip.destination}`)
        const data = await res.json()
        setCityInfo(data)
        setCachedCityInfo(data) // Lock into session cache
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load city guide.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchCity()
    return () => ctrl.abort()
  }, [trip?.destination, trip?.startDate, trip?.endDate, trip?.groupType, getCachedCityInfo, setCachedCityInfo])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
        <div className="h-80 w-full bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  if (error || !cityInfo) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center shadow-lg">
        <div className="text-4xl mb-3">🧭</div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Notice</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">{error || 'Unable to load city information.'}</p>
        <Link
          href="/dashboard/planner"
          className="inline-flex items-center px-4 py-2 rounded-xl bg-[#016B61] text-white text-xs font-bold hover:bg-[#01534B]"
        >
          Go to Itinerary Plan →
        </Link>
      </div>
    )
  }

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="max-w-5xl mx-auto space-y-6"
    >
      {/* ── Header & Gallery ── */}
      <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 mb-2">
              📍 Destination Guide
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {cityInfo.destination}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-0.5">{cityInfo.country}</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/planner"
              className="px-4 py-2 rounded-xl bg-[#016B61] hover:bg-[#01534B] text-white text-xs font-bold shadow-sm transition-all active:scale-95"
            >
              View Day-by-Day Plan →
            </Link>
          </div>
        </div>

        <PhotoGallery photos={cityInfo.photos} city={cityInfo.destination} />
      </motion.div>

      {/* ── Key Facts Chips (Canva Pastel Badges) ── */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <InfoPill
          icon="☀️"
          label="Best Time"
          value={cityInfo.bestTime}
          color="bg-amber-50/70 dark:bg-amber-950/30 border-amber-200/70 dark:border-amber-800/60 text-amber-900 dark:text-amber-200"
        />
        <InfoPill
          icon="💵"
          label="Currency"
          value={cityInfo.currency}
          color="bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/70 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200"
        />
        <InfoPill
          icon="🗣️"
          label="Language"
          value={cityInfo.language}
          color="bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-200/70 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200"
        />
        <InfoPill
          icon="🌤️"
          label="Weather"
          value={cityInfo.weatherSummary}
          color="bg-sky-50/70 dark:bg-sky-950/30 border-sky-200/70 dark:border-sky-800/60 text-sky-900 dark:text-sky-200"
        />
      </motion.div>

      {/* ── City Overview ── */}
      <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <SectionTitle icon="📖" title="About the City" subtitle="Insider snapshot of the culture & vibe" />
        <p className="text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed font-normal">
          {cityInfo.overview}
        </p>
      </motion.div>

      {/* ── Must-See Attractions with Real Photos ── */}
      <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <SectionTitle icon="🏛️" title="Must-See Attractions" subtitle="Top hand-picked highlights with photographs" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cityInfo.attractions.map((attraction, i) => (
            <div
              key={i}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 hover:border-teal-300 dark:hover:border-teal-700 transition-all flex flex-col sm:flex-row items-start gap-4 overflow-hidden"
            >
              {attraction.imageUrl ? (
                <div className="relative w-full sm:w-28 h-32 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 bg-slate-200 dark:bg-slate-700 shadow-inner">
                  <Image
                    src={attraction.imageUrl}
                    alt={attraction.name}
                    fill
                    unoptimized={true}
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 120px"
                  />
                  <span className="absolute top-1.5 left-1.5 w-6 h-6 rounded-md bg-black/70 backdrop-blur-sm text-white text-[10px] font-extrabold flex items-center justify-center">
                    0{i + 1}
                  </span>
                </div>
              ) : (
                <span className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                  0{i + 1}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{attraction.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {attraction.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Local Food Highlights ── */}
      {cityInfo.localFood?.length > 0 && (
        <motion.div variants={fadeUp} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
          <SectionTitle icon="🍜" title="Local Flavors & Dishes" subtitle="Traditional delicacies to taste during your stay" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {cityInfo.localFood.map((dish, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-orange-50/50 dark:bg-slate-800 border border-orange-200/60 dark:border-slate-700 flex items-center gap-3"
              >
                <span className="text-2xl">🍽️</span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white">{dish}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Safety & Etiquette + Transportation ── */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Safety & Tips */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <SectionTitle icon="🛡️" title="Safety & Etiquette" subtitle="Tips for smooth exploration" />
          <ul className="space-y-2.5">
            {cityInfo.safetyTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <span className="text-teal-600 font-bold mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Transportation */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
          <SectionTitle icon="🚇" title="Getting Around" subtitle="Transit & transport advice" />
          <ul className="space-y-2.5">
            {cityInfo.transportTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <span className="text-teal-600 font-bold mt-0.5">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* ── Exact Location & Live Map ── */}
      <motion.div variants={fadeUp}>
        <DestinationMap
          city={cityInfo.destination}
          country={cityInfo.country}
          attractions={cityInfo.attractions}
        />
      </motion.div>
    </motion.div>
  )
}
