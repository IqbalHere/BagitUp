'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTrip } from '@/lib/context/TripContext'
import { motion } from 'framer-motion'

const LOADING_STEPS = [
  'Gathering local destination insights...',
  'Curating top attractions & hidden gems...',
  'Checking seasonal weather & packing recommendations...',
  'Finalizing your customized travel dashboard...',
]

export default function LoadingTripPage() {
  const { trip } = useTrip()
  const router = useRouter()
  const [stepIndex, setStepIndex] = useState(0)
  const [progress, setProgress] = useState(15)

  useEffect(() => {
    if (!trip) {
      router.push('/trip')
      return
    }

    // Step cycle timer
    const stepInterval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % LOADING_STEPS.length)
    }, 800)

    // Progress bar animation
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return 95
        return prev + 18
      })
    }, 500)

    // Redirect to dashboard after 3.2 seconds
    const timer = setTimeout(() => {
      setProgress(100)
      router.push('/dashboard/about')
    }, 3200)

    return () => {
      clearInterval(stepInterval)
      clearInterval(progressInterval)
      clearTimeout(timer)
    }
  }, [trip, router])

  if (!trip) return null

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 transition-colors">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-xl p-8 sm:p-10 text-center"
      >
        {/* Animated Icon */}
        <motion.div
          animate={{
            y: [0, -8, 0],
            rotate: [0, 4, -4, 0],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="w-20 h-20 bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800/80 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-6 shadow-sm"
        >
          ✈️
        </motion.div>

        {/* Title */}
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
          Planning your trip to {trip.destination}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-6">
          Tailoring recommendations for your {trip.groupType} adventure
        </p>

        {/* Canva Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden mb-5 p-0.5 border border-slate-200 dark:border-slate-700">
          <motion.div
            className="bg-[#016B61] h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Cycling Step Text */}
        <div className="h-6 flex items-center justify-center">
          <motion.p
            key={stepIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="text-xs font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600 animate-pulse" />
            <span>{LOADING_STEPS[stepIndex]}</span>
          </motion.p>
        </div>
      </motion.div>
    </main>
  )
}
