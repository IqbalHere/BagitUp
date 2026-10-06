'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTrip } from '@/lib/context/TripContext'
import Image from 'next/image'

interface Product {
  id: number
  title: string
  description: string
  category: string
  price: number
  currency: string
  rating: number
  reviews: number
  image: string
  affiliateUrl: string
  features: string[]
}

export default function GearPage() {
  const { trip } = useTrip()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [packedItems, setPackedItems] = useState<Record<number, boolean>>({})

  useEffect(() => {
    // Load packed states from localStorage
    const saved = localStorage.getItem('bagitup_packed')
    if (saved) {
      try {
        setPackedItems(JSON.parse(saved))
      } catch {}
    }
  }, [])

  const togglePacked = (id: number) => {
    setPackedItems((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      localStorage.setItem('bagitup_packed', JSON.stringify(next))
      return next
    })
  }

  useEffect(() => {
    if (!trip) return

    const fetchProducts = async () => {
      setLoading(true)
      try {
        const response = await fetch(
          `/api/products?destination=${encodeURIComponent(trip.destination)}`
        )
        const data = await response.json()
        setProducts(data.products || [])
      } catch (error) {
        console.error('Error fetching products:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [trip])

  if (!trip) return null

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  const categories = ['All', ...new Set(products.map((p) => p.category))]
  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((p) => p.category === selectedCategory)

  const totalPacked = products.filter((p) => packedItems[p.id]).length
  const packedPercentage = products.length > 0 ? Math.round((totalPacked / products.length) * 100) : 0

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* ── Canva Header & Packing Tracker Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800 mb-2">
            🎒 Smart Packing & Gear Hub
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Essentials for {trip.destination}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium mt-1">
            Recommended gear curated for {trip.groupType} travel. Check items off as you pack!
          </p>
        </div>

        {/* Packing Progress Widget */}
        <div className="min-w-[220px] p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Luggage Packed</span>
            <span className="text-xs font-extrabold text-[#016B61] dark:text-teal-400">
              {totalPacked} / {products.length} ({packedPercentage}%)
            </span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#016B61] h-full rounded-full transition-all duration-300"
              style={{ width: `${packedPercentage}%` }}
            />
          </div>
        </div>
      </motion.div>

      {/* ── Category Filter Pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((category) => {
          const isActive = selectedCategory === category
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`
                px-4 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all duration-150 capitalize
                ${isActive
                  ? 'bg-[#016B61] text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}
              `}
            >
              {category}
            </button>
          )
        })}
      </div>

      {/* ── Product Cards Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence mode="popLayout">
          {filteredProducts.map((product) => {
            const isPacked = !!packedItems[product.id]

            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`
                  bg-white dark:bg-slate-900 border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between
                  ${isPacked
                    ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/20 dark:bg-emerald-950/10'
                    : 'border-slate-200/80 dark:border-slate-800'}
                `}
              >
                <div>
                  {/* Image container */}
                  <div className="relative h-48 sm:h-52 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <Image
                      src={product.image}
                      alt={product.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-sm border border-slate-200/60 dark:border-slate-700">
                      {product.category}
                    </div>

                    {isPacked && (
                      <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2.5 py-1 rounded-full text-[11px] font-extrabold shadow-sm flex items-center gap-1">
                        <span>✓ Packed</span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-5">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
                      {product.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    {/* Features list */}
                    {product.features?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {product.features.slice(0, 2).map((feat, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold"
                          >
                            {feat}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Rating */}
                    <div className="flex items-center gap-1.5 mt-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                      <span className="text-amber-500 font-bold">★ {product.rating}</span>
                      <span>•</span>
                      <span>{product.reviews} reviews</span>
                    </div>
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="p-5 pt-0 border-t border-slate-100 dark:border-slate-800 mt-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                      ${product.price}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePacked(product.id)}
                      className={`
                        px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors
                        ${isPacked
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-300 text-emerald-800 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'}
                      `}
                      title="Toggle packed state"
                    >
                      {isPacked ? '✓ Packed' : 'Pack this'}
                    </button>

                    <a
                      href={product.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-[#016B61] hover:bg-[#01534B] text-white text-xs font-bold shadow-sm transition-opacity"
                    >
                      View Deal →
                    </a>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <div className="text-4xl mb-2">🎒</div>
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No gear found in this category.</p>
        </div>
      )}
    </div>
  )
}
