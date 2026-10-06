'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTrip } from '@/lib/context/TripContext'
import Link from 'next/link'
import Image from 'next/image'

interface Activity {
  time: string
  activity: string
  location: string
  duration: string
  tips?: string[]
}

interface Meals {
  breakfast: string
  lunch: string
  dinner: string
}

interface ItineraryDay {
  day: number
  title: string
  activities: Activity[]
  meals: Meals
}

export default function PlannerPage() {
  const { trip, getDurationInDays, getCachedItinerary, setCachedItinerary, getCachedCityInfo } = useTrip()
  
  const initialCache = getCachedItinerary()
  const cachedCity = getCachedCityInfo()
  const destinationPhotos = cachedCity?.photos || []

  const [itinerary, setItinerary] = useState<ItineraryDay[]>(initialCache?.itinerary || [])
  const [tips, setTips]           = useState<string[]>(initialCache?.tips || [])
  const [overview, setOverview]   = useState<string>(initialCache?.overview || '')
  const [loading, setLoading]     = useState(!initialCache)
  const [selectedDay, setSelectedDay] = useState<number | 'all'>('all')

  useEffect(() => {
    if (!trip) return

    // If plan is already locked in session cache for current trip, do NOT refetch
    const cachedPlan = getCachedItinerary()
    if (cachedPlan && cachedPlan.itinerary?.length > 0) {
      setItinerary(cachedPlan.itinerary || [])
      setTips(cachedPlan.tips || [])
      setOverview(cachedPlan.overview || '')
      setLoading(false)
      return
    }

    const fetchItinerary = async () => {
      setLoading(true)
      try {
        const days = getDurationInDays() || 3
        const response = await fetch('/api/gemini/itinerary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            destination: trip.destination,
            days,
            groupType: trip.groupType,
            startDate: trip.startDate,
            endDate: trip.endDate,
          }),
        })
        const data = await response.json()

        setItinerary(data.itinerary || [])
        setTips(data.tips || [])
        setOverview(data.overview || '')
        setCachedItinerary(data) // Lock in session cache
      } catch (error) {
        console.error('Error fetching itinerary:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchItinerary()
  }, [trip?.destination, trip?.startDate, trip?.endDate, trip?.groupType, getDurationInDays, getCachedItinerary, setCachedItinerary])

  if (!trip) return null

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
      </div>
    )
  }

  const daysCount = itinerary.length || getDurationInDays() || 3
  const displayedDays = selectedDay === 'all'
    ? itinerary
    : itinerary.filter((d) => d.day === selectedDay)

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ── Canva Header Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 mb-2">
            📅 Day-by-Day Schedule
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {trip.destination} Travel Itinerary
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium mt-1">
            Personalized {daysCount}-day schedule tailored for your {trip.groupType} trip
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <Link
            href="/dashboard/gear"
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all"
          >
            Check Packing List →
          </Link>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl bg-[#016B61] hover:bg-[#01534B] text-white text-xs font-bold shadow-sm transition-all active:scale-95"
          >
            Print / Save PDF
          </button>
        </div>
      </motion.div>

      {/* ── Overview & Quick Advice Banner ── */}
      {(overview || tips.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/80 dark:border-teal-800/60 rounded-3xl p-6"
        >
          {overview && (
            <p className="text-sm font-medium text-teal-950 dark:text-teal-100 leading-relaxed mb-4">
              {overview}
            </p>
          )}

          {tips.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 mb-2">
                💡 Planner Tips
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-teal-900 dark:text-teal-200 font-medium">
                {tips.slice(0, 4).map((t, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ── Day Filter Pills (Canva Segmented Control) ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setSelectedDay('all')}
          className={`
            px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all duration-150
            ${selectedDay === 'all'
              ? 'bg-[#016B61] text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}
          `}
        >
          All Days ({daysCount})
        </button>

        {itinerary.map((d) => (
          <button
            key={d.day}
            onClick={() => setSelectedDay(d.day)}
            className={`
              px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all duration-150
              ${selectedDay === d.day
                ? 'bg-[#016B61] text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}
            `}
          >
            Day {d.day}
          </button>
        ))}
      </div>

      {/* ── Itinerary Days Timeline Cards ── */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {displayedDays.map((day) => {
            const dayPhoto = destinationPhotos.length > 0
              ? destinationPhotos[(day.day - 1) % destinationPhotos.length]
              : null

            return (
              <motion.div
                key={day.day}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Day Header Banner with Photo Cover */}
                <div className="relative bg-slate-900 dark:bg-slate-950 text-white overflow-hidden min-h-[90px] flex items-center">
                  {dayPhoto?.src?.large && (
                    <div className="absolute inset-0 opacity-25">
                      <Image
                        src={dayPhoto.src.large}
                        alt={dayPhoto.alt || `Day ${day.day}`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 900px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
                    </div>
                  )}
                  <div className="relative z-10 w-full p-5 sm:p-6 flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-2xl bg-[#016B61] text-white font-extrabold text-sm flex items-center justify-center shadow-inner flex-shrink-0">
                        D{day.day}
                      </span>
                      <div>
                        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">Day {day.day}</h2>
                        <p className="text-slate-300 text-xs sm:text-sm font-medium">{day.title}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-200 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15">
                      {day.activities?.length || 0} stops planned
                    </span>
                  </div>
                </div>

              {/* Day Content */}
              <div className="p-6 sm:p-8 space-y-6">
                {/* Timeline Activities */}
                <div className="space-y-5">
                  {day.activities?.map((act, actIdx) => (
                    <div
                      key={actIdx}
                      className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-5 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 hover:border-teal-300 dark:hover:border-teal-700 transition-colors"
                    >
                      {/* Time Pill */}
                      <div className="flex-shrink-0">
                        <span className="inline-block px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 font-extrabold text-xs">
                          ⏰ {act.time}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {act.activity}
                        </h3>

                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                          <span>📍 {act.location}</span>
                          <span>•</span>
                          <span>⏱️ {act.duration}</span>
                        </div>

                        {act.tips && (
                          <div className="mt-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                            {(Array.isArray(act.tips) ? act.tips : [act.tips]).map((tip, tipIdx) => (
                              <p key={tipIdx} className="flex items-start gap-1.5">
                                <span className="text-teal-600 font-bold">💡</span>
                                <span>{tip}</span>
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Meals Section */}
                {day.meals && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                      <span>🍽️ Recommended Dining</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-slate-800/70 border border-amber-200/60 dark:border-slate-700">
                        <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wide">
                          🌅 Breakfast
                        </p>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200 mt-1">
                          {day.meals.breakfast}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-slate-800/70 border border-emerald-200/60 dark:border-slate-700">
                        <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                          ☀️ Lunch
                        </p>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200 mt-1">
                          {day.meals.lunch}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-purple-50/70 dark:bg-slate-800/70 border border-purple-200/60 dark:border-slate-700">
                        <p className="text-[11px] font-bold text-purple-800 dark:text-purple-300 uppercase tracking-wide">
                          🌆 Dinner
                        </p>
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200 mt-1">
                          {day.meals.dinner}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
        </AnimatePresence>
      </div>
    </div>
  )
}
