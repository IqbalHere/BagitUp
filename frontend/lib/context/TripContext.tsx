'use client'

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'

export interface TripData {
  destination: string
  startDate: string
  endDate: string
  groupType: 'solo' | 'couple' | 'family' | 'friends' | 'business'
}

export interface TripSessionCache {
  tripKey: string
  cityInfo: any | null
  itinerary: any | null
  updatedAt: number
}

interface TripContextType {
  trip: TripData | null
  setTrip: (trip: TripData) => void
  clearTrip: () => void
  hasTrip: boolean
  getDurationInDays: () => number
  // Session Cache
  sessionCache: TripSessionCache | null
  getCachedCityInfo: () => any | null
  getCachedItinerary: () => any | null
  setCachedCityInfo: (data: any) => void
  setCachedItinerary: (data: any) => void
  clearSessionCache: () => void
}

const TripContext = createContext<TripContextType>({
  trip: null,
  setTrip: () => {},
  clearTrip: () => {},
  hasTrip: false,
  getDurationInDays: () => 0,
  sessionCache: null,
  getCachedCityInfo: () => null,
  getCachedItinerary: () => null,
  setCachedCityInfo: () => {},
  setCachedItinerary: () => {},
  clearSessionCache: () => {},
})

export const useTrip = () => useContext(TripContext)

function computeTripKey(t: TripData | null): string {
  if (!t) return ''
  return `${t.destination.trim().toLowerCase()}__${t.startDate}__${t.endDate}__${t.groupType}`
}

export const TripProvider = ({ children }: { children: ReactNode }) => {
  const [trip, setTripState] = useState<TripData | null>(null)
  const [sessionCache, setSessionCacheState] = useState<TripSessionCache | null>(null)
  const [mounted, setMounted] = useState(false)

  // Load trip and session cache on mount
  useEffect(() => {
    try {
      const savedTrip = localStorage.getItem('bagitup_trip')
      if (savedTrip) {
        const parsed = JSON.parse(savedTrip)
        setTripState(parsed)

        // Check session storage for existing locked cache
        const savedCache = sessionStorage.getItem('bagitup_session_cache')
        if (savedCache) {
          const parsedCache: TripSessionCache = JSON.parse(savedCache)
          const expectedKey = computeTripKey(parsed)
          if (parsedCache.tripKey === expectedKey) {
            setSessionCacheState(parsedCache)
          } else {
            sessionStorage.removeItem('bagitup_session_cache')
          }
        }
      }
    } catch (error) {
      console.error('Error loading trip from storage:', error)
    }
    setMounted(true)
  }, [])

  const setTrip = useCallback((tripData: TripData) => {
    const oldKey = computeTripKey(trip)
    const newKey = computeTripKey(tripData)

    setTripState(tripData)
    localStorage.setItem('bagitup_trip', JSON.stringify(tripData))

    // If destination or trip details changed, clear old session cache
    if (oldKey !== newKey) {
      const freshCache: TripSessionCache = {
        tripKey: newKey,
        cityInfo: null,
        itinerary: null,
        updatedAt: Date.now(),
      }
      setSessionCacheState(freshCache)
      sessionStorage.setItem('bagitup_session_cache', JSON.stringify(freshCache))
    }
  }, [trip])

  const clearTrip = useCallback(() => {
    setTripState(null)
    setSessionCacheState(null)
    localStorage.removeItem('bagitup_trip')
    sessionStorage.removeItem('bagitup_session_cache')
  }, [])

  const clearSessionCache = useCallback(() => {
    setSessionCacheState(null)
    sessionStorage.removeItem('bagitup_session_cache')
  }, [])

  const getCachedCityInfo = useCallback(() => {
    if (!trip || !sessionCache) return null
    const currentKey = computeTripKey(trip)
    return sessionCache.tripKey === currentKey ? sessionCache.cityInfo : null
  }, [trip, sessionCache])

  const getCachedItinerary = useCallback(() => {
    if (!trip || !sessionCache) return null
    const currentKey = computeTripKey(trip)
    return sessionCache.tripKey === currentKey ? sessionCache.itinerary : null
  }, [trip, sessionCache])

  const setCachedCityInfo = useCallback((data: any) => {
    if (!trip) return
    const key = computeTripKey(trip)
    setSessionCacheState((prev) => {
      const updated: TripSessionCache = {
        tripKey: key,
        cityInfo: data,
        itinerary: prev?.tripKey === key ? prev.itinerary : null,
        updatedAt: Date.now(),
      }
      try {
        sessionStorage.setItem('bagitup_session_cache', JSON.stringify(updated))
      } catch (e) {
        console.warn('sessionStorage quota exceeded', e)
      }
      return updated
    })
  }, [trip])

  const setCachedItinerary = useCallback((data: any) => {
    if (!trip) return
    const key = computeTripKey(trip)
    setSessionCacheState((prev) => {
      const updated: TripSessionCache = {
        tripKey: key,
        cityInfo: prev?.tripKey === key ? prev.cityInfo : null,
        itinerary: data,
        updatedAt: Date.now(),
      }
      try {
        sessionStorage.setItem('bagitup_session_cache', JSON.stringify(updated))
      } catch (e) {
        console.warn('sessionStorage quota exceeded', e)
      }
      return updated
    })
  }, [trip])

  const getDurationInDays = useCallback(() => {
    if (!trip?.startDate || !trip?.endDate) return 0
    const start = new Date(trip.startDate)
    const end = new Date(trip.endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays + 1
  }, [trip?.startDate, trip?.endDate])

  return (
    <TripContext.Provider
      value={{
        trip,
        setTrip,
        clearTrip,
        hasTrip: !!trip,
        getDurationInDays,
        sessionCache,
        getCachedCityInfo,
        getCachedItinerary,
        setCachedCityInfo,
        setCachedItinerary,
        clearSessionCache,
      }}
    >
      {children}
    </TripContext.Provider>
  )
}
