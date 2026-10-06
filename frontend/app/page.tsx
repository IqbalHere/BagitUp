'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useAuth } from '@/lib/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'

/* ── Framer Motion variants ───────────────────────────────────── */
const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.3,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 1, 0.5, 1] } },
}

const featureCards = [
  {
    icon: '🤖',
    title: 'AI-Powered Itineraries',
    description: 'Personalised day-by-day plans crafted by Groq\'s LLM in seconds',
    accent: 'from-skyblue/30 to-deepblue/20',
  },
  {
    icon: '🎒',
    title: 'Smart Packing Lists',
    description: 'Gear recommendations tailored to your destination and trip style',
    accent: 'from-mintgreen/30 to-tealgreen/20',
  },
  {
    icon: '🌍',
    title: 'Local Intelligence',
    description: 'Etiquette tips, safety guides, phrasebooks and insider knowledge',
    accent: 'from-lavender/30 to-purple-600/20',
  },
  {
    icon: '💰',
    title: 'Best Travel Deals',
    description: 'Hotels, flights and gear all in one place — with live comparisons',
    accent: 'from-skyblue/30 to-mintgreen/20',
  },
]

const stats = [
  { value: '10k+', label: 'Trips planned' },
  { value: '50+',  label: 'Destinations' },
  { value: '4.9★', label: 'Average rating' },
  { value: '< 10s', label: 'Plan generated' },
]

/* ── Video Hero Background ────────────────────────────────────── */
function VideoBackground({ scrollY }: { scrollY: number }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoLoaded, setVideoLoaded] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    mq.addEventListener('change', (e) => setPrefersReducedMotion(e.matches))
  }, [])

  // Parallax: video shifts up as user scrolls
  const videoStyle = {
    transform: `translateY(${scrollY * 0.4}px) scale(1.05)`,
    willChange: 'transform',
  }

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Poster / fallback image — always rendered for immediate LCP */}
      <Image
        src="/hero-background.jpg"
        alt=""
        fill
        priority
        quality={85}
        className="object-cover"
        style={videoLoaded ? { opacity: 0, transition: 'opacity 0.8s' } : {}}
        sizes="100vw"
      />

      {/* Video — only plays when motion is OK */}
      {!prefersReducedMotion && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="none"                    /* lazy load */
          poster="/hero-background.jpg"
          onCanPlay={() => setVideoLoaded(true)}
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
          style={{
            ...videoStyle,
            opacity: videoLoaded ? 1 : 0,
          }}
          aria-hidden="true"
        >
          {/* TODO: add real video files — see /public/videos/README.md */}
          <source src="/videos/hero.webm" type="video/webm" />
          <source src="/videos/hero.mp4"  type="video/mp4" />
        </video>
      )}

      {/* Dark gradient overlay — ensures text contrast */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,.55) 0%, rgba(0,0,0,.2) 50%, rgba(0,0,0,.7) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Clean backdrop darkening */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        aria-hidden="true"
      />
    </div>
  )
}

/* ── Main Page ────────────────────────────────────────────────── */
export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { scrollY } = useScroll()
  const [scrollVal, setScrollVal] = useState(0)

  // Parallax scroll value for video
  useEffect(() => {
    return scrollY.on('change', (v) => setScrollVal(v))
  }, [scrollY])

  // Redirect authenticated users to their dashboard
  useEffect(() => {
    if (!loading && user) {
      router.push('/trip')
    }
  }, [user, loading, router])

  // Hero text opacity/parallax — must be called before any early returns
  const heroOpacity   = useTransform(scrollY, [0, 400], [1, 0])
  const heroTranslate = useTransform(scrollY, [0, 400], [0, -60])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 rounded-full border-2 border-tealgreen border-t-transparent"
        />
      </div>
    )
  }

  return (
    <main className="min-h-screen relative overflow-x-hidden">
      {/* ── Video Background ── */}
      <VideoBackground scrollY={scrollVal} />

      {/* ── Hero Section ─────────────────────────────────────── */}
      <section
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-4"
        aria-label="Hero"
      >
        <motion.div
          style={{ opacity: heroOpacity, y: heroTranslate }}
          variants={container}
          initial="hidden"
          animate="show"
          className="max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div variants={item} className="inline-flex mb-6">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-white/15 backdrop-blur-sm border border-white/20 text-white">
              <span className="w-2 h-2 rounded-full bg-mintgreen animate-pulse" aria-hidden="true" />
              AI-powered travel planning
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={item}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white drop-shadow-lg leading-[1.1] mb-6"
          >
            Plan Your{' '}
            <span className="text-teal-400 font-extrabold drop-shadow-lg">
              Perfect Trip
            </span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            variants={item}
            className="text-lg sm:text-xl md:text-2xl text-white/85 font-medium max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AI-powered itineraries, smart packing lists, and local insights —
            all in one beautiful Gen‑Z app.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={item} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/auth" className="w-full sm:w-auto">
              <Button
                variant="hero"
                size="xl"
                className="w-full sm:w-auto"
                aria-label="Get started for free"
              >
                Get Started Free →
              </Button>
            </Link>
            <Link
              href="#how-it-works"
              className="text-white/80 hover:text-white text-base font-semibold transition-colors underline-offset-4 hover:underline"
            >
              See how it works
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        >
          <span className="text-white/50 text-xs font-medium tracking-widest uppercase">Scroll</span>
          <div className="w-px h-10 bg-gradient-to-b from-white/40 to-transparent" />
        </motion.div>
      </section>

      {/* ── Stats bar — slides over the video ─────────────────── */}
      <section className="relative bg-black/70 backdrop-blur-lg border-y border-white/10">
        <div className="container mx-auto px-4 py-8 max-w-5xl">
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-50px' }}
            variants={container}
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={item} className="text-center">
                <div className="text-2xl md:text-3xl font-extrabold text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-white/60 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features Section ─────────────────────────────────── */}
      <section
        id="how-it-works"
        className="relative py-20 md:py-32 px-4"
      >
        {/* Blurred bg panel to separate from video */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" />

        <div className="relative container mx-auto max-w-6xl">
          {/* Section header */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4">
              Everything You Need
            </h2>
            <p className="text-white/70 text-lg max-w-xl mx-auto">
              From destination research to gear shopping — BagitUp has you covered.
            </p>
          </motion.div>

          {/* Feature cards */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            variants={container}
          >
            {featureCards.map((feat) => (
              <motion.div
                key={feat.title}
                variants={item}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className={`
                  bg-gradient-to-br ${feat.accent}
                  backdrop-blur-xl border border-white/15
                  rounded-2xl p-6 text-center
                  hover:border-white/30 hover:shadow-glass
                  transition-colors duration-300
                `}
              >
                <div className="text-4xl mb-4" aria-hidden="true">{feat.icon}</div>
                <h3 className="text-base font-bold text-white mb-2 leading-snug">
                  {feat.title}
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">{feat.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────── */}
      <section className="relative py-20 md:py-28 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/70" aria-hidden="true" />

        <div className="relative container mx-auto max-w-4xl">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
              Ready in 3 Steps
            </h2>
          </motion.div>

          <motion.ol
            className="space-y-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={container}
          >
            {[
              { step: '01', title: 'Enter Your Trip',      desc: "Destination, dates, and who you're travelling with." },
              { step: '02', title: 'AI Builds Your Plan',  desc: 'Groq generates a personalised itinerary, packing list and local guide in under 10 seconds.' },
              { step: '03', title: 'Explore & Book',       desc: 'Browse flight and hotel deals, and buy recommended gear — all in one dashboard.' },
            ].map((s) => (
              <motion.li
                key={s.step}
                variants={item}
                className="flex items-start gap-5 p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15"
              >
                <span className="text-3xl font-extrabold text-lavender/80 font-mono leading-none mt-1 select-none w-10 flex-shrink-0">
                  {s.step}
                </span>
                <div>
                  <h3 className="text-white font-bold text-lg mb-1">{s.title}</h3>
                  <p className="text-white/65 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </section>

      {/* ── CTA Section ──────────────────────────────────────── */}
      <section className="relative py-24 px-4">
        <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" aria-hidden="true" />

        <div className="relative container mx-auto max-w-2xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-br from-tealgreen/30 to-lavender/30 backdrop-blur-xl border border-white/20 rounded-3xl p-8 md:p-14 shadow-heavy"
          >
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
              Ready to Start Planning?
            </h2>
            <p className="text-white/75 text-base md:text-lg mb-10 font-medium">
              Join travellers who plan smarter with BagitUp. Free forever.
            </p>
            <Link href="/auth">
              <Button variant="hero" size="xl" className="mx-auto">
                Sign Up Free →
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="relative border-t border-white/10 py-6 px-4 text-center">
        <div className="absolute inset-0 bg-black/70" aria-hidden="true" />
        <p className="relative text-white/40 text-sm">
          © {new Date().getFullYear()} BagitUp · Built for Gen‑Z travelers ✈️
        </p>
      </footer>
    </main>
  )
}
