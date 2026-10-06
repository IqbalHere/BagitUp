'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/context/AuthContext'
import { useTrip } from '@/lib/context/TripContext'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

type GroupType = 'solo' | 'couple' | 'family' | 'friends' | 'business'

const GROUP_TYPES = [
  { value: 'solo'     as GroupType, label: 'Solo Traveler', icon: '🧳', desc: 'Just me exploring' },
  { value: 'couple'   as GroupType, label: 'Couple Trip',   icon: '💑', desc: 'Romantic getaway' },
  { value: 'family'   as GroupType, label: 'Family Vacation',icon: '👨‍👩‍👧‍👦', desc: 'Fun with kids & adults' },
  { value: 'friends'  as GroupType, label: 'With Friends',  icon: '👥', desc: 'Squad adventure' },
  { value: 'business' as GroupType, label: 'Work & Travel', icon: '💼', desc: 'Business / Bleisure' },
]

const POPULAR_DESTINATIONS = [
  { name: 'Tokyo', flag: '🗼' },
  { name: 'Paris', flag: '🥐' },
  { name: 'Bali', flag: '🌴' },
  { name: 'New York', flag: '🗽' },
  { name: 'London', flag: '🎡' },
  { name: 'Rome', flag: '🏛️' },
]

const today = new Date().toISOString().split('T')[0]

export default function TripPage() {
  const { user, loading: authLoading } = useAuth()
  const { setTrip, trip, clearSessionCache } = useTrip()
  const router                         = useRouter()

  const [destination, setDestination]  = useState(trip?.destination ?? '')
  const [startDate, setStartDate]      = useState(trip?.startDate ?? '')
  const [endDate, setEndDate]          = useState(trip?.endDate ?? '')
  const [groupType, setGroupType]      = useState<GroupType>(trip?.groupType ?? 'solo')
  const [error, setError]              = useState('')
  const [loading, setLoading]          = useState(false)

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth')
  }, [authLoading, user, router])

  // Calculate duration preview
  const daysDiff = (() => {
    if (!startDate || !endDate) return null
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    return diff >= 0 ? diff + 1 : null
  })()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const start = new Date(startDate)
    const end   = new Date(endDate)
    const now   = new Date(); now.setHours(0, 0, 0, 0)

    if (!destination.trim()) return setError('Please choose or type your destination.')
    if (!startDate)           return setError('Please select a start date.')
    if (!endDate)             return setError('Please select an end date.')
    if (start < now)          return setError('Start date cannot be in the past.')
    if (end < start)          return setError('End date must be after the start date.')

    setLoading(true)
    clearSessionCache()
    setTrip({ destination: destination.trim(), startDate, endDate, groupType })
    router.push('/loading-trip')
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-10 h-10 rounded-full border-3 border-teal-600 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-8 md:py-14 transition-colors">
      <div className="max-w-2xl mx-auto">
        {/* Top Header & Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300 transition-colors"
          >
            ← Home
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200">
            Step 1 of 2 • Trip Setup
          </span>
        </div>

        {/* Canva Professional Elevated Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-xl p-6 sm:p-10"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-teal-50 dark:bg-teal-950/60 border border-teal-100 dark:border-teal-800/80 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-sm">
              🗺️
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Where to next?
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base mt-2 font-medium">
              Tell us your destination and dates. Our AI will build your custom guide, packing list & itinerary.
            </p>
          </div>

          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm font-semibold flex items-center gap-3"
                role="alert"
              >
                <span className="text-lg">⚠️</span>
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Destination Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Destination City or Region
                <span className="text-rose-500 ml-1">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Kyoto, Barcelona, Reykjavik, Honolulu"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-base focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white dark:focus:bg-slate-900 transition-all placeholder:text-slate-400"
                />
              </div>

              {/* Popular destination chips */}
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-slate-400">Popular:</span>
                {POPULAR_DESTINATIONS.map((pop) => (
                  <button
                    key={pop.name}
                    type="button"
                    onClick={() => setDestination(pop.name)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all border border-transparent hover:border-teal-200 dark:hover:border-teal-700 active:scale-95"
                  >
                    <span>{pop.flag}</span>
                    <span>{pop.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Date Range */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Travel Dates
                  <span className="text-rose-500 ml-1">*</span>
                </label>
                {daysDiff !== null && (
                  <span className="text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-800">
                    ⏱️ {daysDiff} {daysDiff === 1 ? 'day' : 'days'} total
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <span className="text-xs font-medium text-slate-500 block mb-1">Departure</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={today}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white dark:focus:bg-slate-900 transition-all"
                  />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-500 block mb-1">Return</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate || today}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white dark:focus:bg-slate-900 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Travel Group Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Who Is Traveling?
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {GROUP_TYPES.map((g) => {
                  const isSelected = groupType === g.value
                  return (
                    <button
                      key={g.value}
                      type="button"
                      onClick={() => setGroupType(g.value)}
                      className={`
                        p-3.5 rounded-2xl text-left border-2 transition-all duration-150 flex flex-col justify-between
                        ${isSelected
                          ? 'border-[#016B61] bg-teal-50/80 dark:bg-teal-950/40 text-[#016B61] dark:text-teal-200 shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200'}
                      `}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-2xl">{g.icon}</span>
                        {isSelected && (
                          <span className="w-5 h-5 rounded-full bg-[#016B61] text-white flex items-center justify-center text-[10px] font-bold">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="font-bold text-xs sm:text-sm mt-1">{g.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal leading-tight mt-0.5">
                        {g.desc}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 rounded-2xl bg-[#016B61] hover:bg-[#01534B] text-white font-extrabold text-base shadow-lg hover:shadow-xl transition-all active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span>Generating your itinerary...</span>
                ) : (
                  <>
                    <span>Generate My Travel Plan</span>
                    <span className="text-xl">✨</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </main>
  )
}
