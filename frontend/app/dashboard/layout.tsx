'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/context/AuthContext'
import { useTrip } from '@/lib/context/TripContext'
import { motion, AnimatePresence } from 'framer-motion'

const TABS = [
  { name: 'City Guide',       path: '/dashboard/about',    icon: '🗺️', short: 'Guide' },
  { name: 'Itinerary Plan',   path: '/dashboard/planner',  icon: '📅', short: 'Plan' },
  { name: 'Gear & Packing',   path: '/dashboard/gear',     icon: '🎒', short: 'Packing' },
  { name: 'Deals & Bookings', path: '/dashboard/bookings', icon: '✈️', short: 'Bookings' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth()
  const { trip, hasTrip }          = useTrip()
  const router                     = useRouter()
  const pathname                   = usePathname()
  const [mounted, setMounted]      = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!loading && mounted) {
      if (!user) {
        router.push('/auth')
      } else if (!hasTrip) {
        router.push('/trip')
      }
    }
  }, [user, loading, hasTrip, mounted, router])

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push('/')
    } catch {
      router.push('/')
    }
  }

  // Loading state
  if (loading || !mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-3 border-teal-600 border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading your travel dashboard...</p>
        </div>
      </div>
    )
  }

  // If unauthenticated or no trip, show a friendly fallback while redirecting
  if (!user || !hasTrip) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
        <div className="text-center max-w-sm p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg">
          <div className="text-4xl mb-3">🧳</div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No active trip found</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Let&apos;s set up your destination and travel dates first.
          </p>
          <Link
            href="/trip"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#016B61] text-white text-sm font-bold shadow hover:bg-[#01534B] transition-colors"
          >
            Create Trip Plan →
          </Link>
        </div>
      </div>
    )
  }

  const userInitial = user.displayName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* ── Canva Pro Top Header ── */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Left: Brand + Active Trip Chip */}
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/dashboard/about"
                className="flex items-center gap-2.5 font-extrabold text-xl text-teal-800 dark:text-teal-400 hover:opacity-90 transition-opacity flex-shrink-0"
                aria-label="BagitUp Dashboard"
              >
                <span className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-lg shadow-sm">
                  ✈️
                </span>
                <span className="tracking-tight hidden sm:inline">BagitUp</span>
              </Link>

              {/* Active Trip Badge Chip */}
              {trip && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 rounded-full text-xs font-semibold truncate max-w-[200px] sm:max-w-xs">
                  <span className="w-2 h-2 rounded-full bg-teal-600 flex-shrink-0" />
                  <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">Trip:</span>
                  <span className="text-slate-800 dark:text-white font-bold truncate">{trip.destination}</span>
                </div>
              )}
            </div>

            {/* Center: Desktop Segmented Control Dock (Hidden on mobile) */}
            <nav className="hidden lg:flex items-center bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
              {TABS.map((tab) => {
                const active = pathname === tab.path
                return (
                  <Link
                    key={tab.path}
                    href={tab.path}
                    className={`
                      relative flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-150
                      ${active
                        ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-sm border border-slate-200/60 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800'}
                    `}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.name}</span>
                  </Link>
                )
              })}
            </nav>

            {/* Right: Actions & User Avatar */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href="/trip"
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200/70 dark:border-slate-700"
              >
                <span>✏️</span>
                <span>Edit Trip</span>
              </Link>

              {/* User Avatar & Logout */}
              <div className="flex items-center gap-2 pl-1 border-l border-slate-200 dark:border-slate-800">
                <div
                  className="w-8 h-8 rounded-full bg-teal-700 text-white font-extrabold text-xs flex items-center justify-center shadow-sm"
                  title={user.email || 'User'}
                >
                  {userInitial}
                </div>
                <button
                  onClick={handleSignOut}
                  className="text-xs font-bold text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 p-1.5 rounded-lg transition-colors"
                  title="Sign out"
                >
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Tablet Sub-Header Tab Bar (Medium screens) ── */}
        <div className="lg:hidden hidden sm:block border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
          <div className="container mx-auto px-4 max-w-7xl flex items-center gap-1.5 py-2">
            {TABS.map((tab) => {
              const active = pathname === tab.path
              return (
                <Link
                  key={tab.path}
                  href={tab.path}
                  className={`
                    flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all
                    ${active
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-[#016B61] dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}
                  `}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.name}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </header>

      {/* ── Main Content Area (Extra bottom padding on mobile for dock) ── */}
      <main className="flex-1 container mx-auto px-4 sm:px-6 max-w-7xl py-6 pb-24 sm:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Mobile Bottom Navigation Bar (Canva Mobile App Style) ── */}
      <nav
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/90 dark:border-slate-800 px-3 py-2 flex items-center justify-around shadow-2xl"
        aria-label="Mobile Navigation"
      >
        {TABS.map((tab) => {
          const active = pathname === tab.path
          return (
            <Link
              key={tab.path}
              href={tab.path}
              className={`
                flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-150 relative min-w-[64px]
                ${active
                  ? 'text-[#016B61] dark:text-teal-400 font-extrabold'
                  : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-900 dark:hover:text-white'}
              `}
            >
              <span className="text-xl mb-0.5">{tab.icon}</span>
              <span className="text-[10px] leading-tight tracking-tight">{tab.short}</span>
              {active && (
                <motion.div
                  layoutId="mobile-indicator"
                  className="w-1.5 h-1.5 rounded-full bg-[#016B61] dark:bg-teal-400 mt-1"
                  transition={{ duration: 0.2 }}
                />
              )}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
