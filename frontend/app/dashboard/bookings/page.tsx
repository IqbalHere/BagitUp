'use client'

import { motion } from 'framer-motion'
import { useTrip } from '@/lib/context/TripContext'

interface Partner {
  name: string
  logo: string
  badge: string
  description: string
  url: string
  tag: string
}

export default function BookingsPage() {
  const { trip } = useTrip()

  if (!trip) return null

  const hotelPartners: Partner[] = [
    {
      name: 'Booking.com',
      logo: '🏨',
      badge: 'Best Flexibility',
      description: 'Exclusive member rates with free cancellation options on thousands of properties.',
      url: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(trip.destination)}`,
      tag: 'Verified Deals',
    },
    {
      name: 'Agoda',
      logo: '🏩',
      badge: 'Secret Deals',
      description: 'Instant VIP discounts and loyalty rewards across boutique hotels & resorts.',
      url: `https://www.agoda.com/search?city=${encodeURIComponent(trip.destination)}`,
      tag: 'Top Asia & Global',
    },
    {
      name: 'Hotels.com',
      logo: '🏪',
      badge: 'Reward Nights',
      description: 'Collect 1 reward night for every 10 nights you stay worldwide.',
      url: `https://www.hotels.com/search.do?q-destination=${encodeURIComponent(trip.destination)}`,
      tag: 'Earn 10:1',
    },
  ]

  const flightPartners: Partner[] = [
    {
      name: 'Skyscanner',
      logo: '✈️',
      badge: 'Price Comparison',
      description: 'Scan across 1,000+ airlines and agencies simultaneously with zero hidden fees.',
      url: `https://www.skyscanner.com/transport/flights-to/${encodeURIComponent(trip.destination)}`,
      tag: 'Cheapest Months',
    },
    {
      name: 'Google Flights',
      logo: '🌐',
      badge: 'Price Prediction',
      description: 'Track real-time flight trends and discover the optimal calendar day to book.',
      url: `https://www.google.com/travel/flights?q=flights%20to%20${encodeURIComponent(trip.destination)}`,
      tag: 'Fastest Tool',
    },
    {
      name: 'Kayak',
      logo: '🛫',
      badge: 'Hacker Fares',
      description: 'Mix & match tickets from different airlines to save up to 40% on round trips.',
      url: `https://www.kayak.com/flights-to-${encodeURIComponent(trip.destination)}`,
      tag: 'Smart Combos',
    },
  ]

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    } catch {
      return dateString
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ── Header Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 mb-2">
            ✈️ Verified Travel Deals
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Bookings & Travel Hub
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium mt-1">
            Compare verified hotel and flight prices for {trip.destination}
          </p>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5">
            <span>📅</span>
            <span>{formatDate(trip.startDate)} – {formatDate(trip.endDate)}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-slate-500 capitalize">
            <span>👥</span>
            <span>{trip.groupType} travel style</span>
          </div>
        </div>
      </motion.div>

      {/* ── Hotels & Stays ── */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏨</span>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
            Hotels & Accommodations
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {hotelPartners.map((partner, index) => (
            <motion.a
              key={partner.name}
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-teal-300 dark:hover:border-teal-700 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
                    {partner.logo}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800">
                    {partner.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#016B61] dark:group-hover:text-teal-400 transition-colors">
                  {partner.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {partner.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">{partner.tag}</span>
                <span className="text-xs font-bold text-[#016B61] dark:text-teal-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  View Stays →
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>

      {/* ── Flights ── */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">✈️</span>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
            Flights & Airfare Comparison
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {flightPartners.map((partner, index) => (
            <motion.a
              key={partner.name}
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + index * 0.05 }}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-teal-300 dark:hover:border-teal-700 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
                    {partner.logo}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-800">
                    {partner.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#016B61] dark:group-hover:text-teal-400 transition-colors">
                  {partner.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {partner.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">{partner.tag}</span>
                <span className="text-xs font-bold text-[#016B61] dark:text-teal-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Search Flights →
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>

      {/* ── Booking Tips ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">💡</span>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Gen-Z Travel Deal Secrets</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300 font-medium">
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>Search in incognito mode to avoid cookie-based fare inflation.</span>
          </div>
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>Tuesdays and Wednesdays typically feature lower airfare than weekends.</span>
          </div>
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>Always choose hotels with free cancellation up to 48h before arrival.</span>
          </div>
          <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-emerald-500 font-bold">✓</span>
            <span>Enable price alerts on Google Flights to book during sudden drops.</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
