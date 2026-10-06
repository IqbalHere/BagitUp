import { NextRequest, NextResponse } from 'next/server'

interface PexelsPhoto {
  id: number
  alt: string
  url: string
  src: { large2x: string; large: string; medium: string }
  photographer: string
  photographerUrl: string
}

const CANDIDATE_MODELS = [
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'allam-2-7b',
  'llama-3.1-8b-instant',
]

/**
 * Fetch destination & landmark photography from:
 * 1. Pexels (if PEXELS_API_KEY configured)
 * 2. Unsplash (if UNSPLASH_ACCESS_KEY configured)
 * 3. Wikimedia Commons REST API (100% FREE, NO KEY NEEDED, global fast CDN)
 */
async function fetchDestinationPhotos(city: string): Promise<PexelsPhoto[]> {
  const photos: PexelsPhoto[] = []
  const seenUrls = new Set<string>()

  // 1. Check Pexels API key
  const pexelsKey = process.env.PEXELS_API_KEY
  if (pexelsKey && pexelsKey.length > 10) {
    try {
      const pexelsRes = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(city + ' travel')}&per_page=6&orientation=landscape`,
        { headers: { Authorization: pexelsKey } }
      )
      if (pexelsRes.ok) {
        const pData = await pexelsRes.json()
        if (pData.photos && pData.photos.length > 0) {
          for (const p of pData.photos) {
            photos.push({
              id: p.id,
              alt: p.alt || `${city} photo`,
              url: p.url,
              src: { large2x: p.src.large2x, large: p.src.large, medium: p.src.medium },
              photographer: p.photographer,
              photographerUrl: p.photographer_url,
            })
            seenUrls.add(p.src.large)
          }
          return photos
        }
      }
    } catch (e) {
      console.warn(`[CityInfo API] Pexels error:`, e)
    }
  }

  // 2. Check Unsplash API key
  const unsplashKey = process.env.UNSPLASH_ACCESS_KEY
  if (unsplashKey && unsplashKey.length > 10) {
    try {
      const unsplashRes = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(city + ' travel')}&orientation=landscape&per_page=6&client_id=${unsplashKey}`
      )
      if (unsplashRes.ok) {
        const uData = await unsplashRes.json()
        if (uData.results && uData.results.length > 0) {
          for (const u of uData.results) {
            photos.push({
              id: Math.abs(u.id.split('').reduce((a: number, b: string) => ((a << 5) - a) + b.charCodeAt(0), 0)),
              alt: u.alt_description || `${city} travel`,
              url: u.links?.html || 'https://unsplash.com',
              src: { large2x: u.urls.regular, large: u.urls.regular, medium: u.urls.small },
              photographer: u.user?.name || 'Unsplash Contributor',
              photographerUrl: u.user?.links?.html || 'https://unsplash.com',
            })
            seenUrls.add(u.urls.regular)
          }
          return photos
        }
      }
    } catch (e) {
      console.warn(`[CityInfo API] Unsplash error:`, e)
    }
  }

  // 1. Direct city summary main image (using fast 1200px thumbnail)
  try {
    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`,
      { headers: { 'User-Agent': 'BagitUpTravel/1.0 (contact@bagitup.app)' }, next: { revalidate: 3600 } }
    )
    if (summaryRes.ok) {
      const data = await summaryRes.json()
      // Prioritize web-scaled thumbnail to avoid 10MB+ raw files and Wikimedia 429 hotlink blocks
      const img = data.thumbnail?.source || data.originalimage?.source
      if (img) {
        seenUrls.add(img)
        photos.push({
          id: Math.abs(city.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0)),
          alt: `${data.title} - ${city}`,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,
          src: {
            large2x: img,
            large: img,
            medium: data.thumbnail?.source || img,
          },
          photographer: `Wikimedia / ${data.title}`,
          photographerUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title)}`,
        })
      }
    }
  } catch (e) {
    console.warn(`[CityInfo API] Wikipedia summary error for ${city}:`, e)
  }

  // 2. Search related landmark pages in that destination
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages|extracts&piprop=original|thumbnail&pithumbsize=1200&generator=search&gsrsearch=${encodeURIComponent(`${city} landmark architecture tourism`)}&gsrlimit=10`
    const searchRes = await fetch(searchUrl, {
      headers: { 'User-Agent': 'BagitUpTravel/1.0 (contact@bagitup.app)' },
      next: { revalidate: 3600 },
    })

    if (searchRes.ok) {
      const data = await searchRes.json()
      const pages = Object.values(data.query?.pages || {}) as any[]

      for (const page of pages) {
        // Use thumbnail source (scaled to 1200px webp/jpeg) for instant CDN delivery
        const thumbSrc = page.thumbnail?.source || page.original?.source
        if (
          thumbSrc &&
          !seenUrls.has(thumbSrc) &&
          !thumbSrc.includes('Icon') &&
          !thumbSrc.includes('Flag') &&
          !thumbSrc.includes('Map') &&
          !thumbSrc.includes('Logo') &&
          !thumbSrc.includes('coat_of_arms')
        ) {
          seenUrls.add(thumbSrc)
          photos.push({
            id: page.pageid || photos.length + 1,
            alt: `${page.title} in ${city}`,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
            src: {
              large2x: thumbSrc,
              large: thumbSrc,
              medium: page.thumbnail?.source || thumbSrc,
            },
            photographer: `Wikimedia / ${page.title}`,
            photographerUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
          })
        }
      }
    }
  } catch (e) {
    console.warn(`[CityInfo API] Wikipedia search error for ${city}:`, e)
  }

  // 3. Fallback high-res image if still empty
  if (photos.length === 0) {
    photos.push({
      id: 999,
      alt: `${city} Landscape`,
      url: `https://unsplash.com/s/photos/${encodeURIComponent(city)}`,
      src: {
        large2x: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80',
        large:   'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
        medium:  'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80',
      },
      photographer: 'Travel Photography Community',
      photographerUrl: 'https://unsplash.com',
    })
  }

  return photos
}

/**
 * Fetch image for an attraction
 */
async function fetchAttractionImage(attractionName: string, city: string): Promise<string | undefined> {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(attractionName)}`
    const res = await fetch(url, { headers: { 'User-Agent': 'BagitUpTravel/1.0 (contact@bagitup.app)' } })
    if (res.ok) {
      const data = await res.json()
      const img = data.thumbnail?.source || data.originalimage?.source
      if (img && !img.includes('Map') && !img.includes('Flag')) return img
    }
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original|thumbnail&pithumbsize=800&generator=search&gsrsearch=${encodeURIComponent(`${attractionName} ${city}`)}&gsrlimit=1`
    const sRes = await fetch(searchUrl, { headers: { 'User-Agent': 'BagitUpTravel/1.0 (contact@bagitup.app)' } })
    if (sRes.ok) {
      const data = await sRes.json()
      const page = Object.values(data.query?.pages || {})[0] as any
      const img = page?.thumbnail?.source || page?.original?.source
      if (img && !img.includes('Map') && !img.includes('Flag')) return img
    }
  } catch {}
  return undefined
}

export async function GET(req: NextRequest) {
  const sp        = req.nextUrl.searchParams
  const city      = (sp.get('city') ?? sp.get('place') ?? sp.get('destination') ?? '').trim()
  const groupType = sp.get('groupType') ?? 'solo'
  const startDate = sp.get('startDate') ?? ''
  const endDate   = sp.get('endDate')   ?? ''

  if (!city) {
    return NextResponse.json({ error: 'city is required' }, { status: 400 })
  }

  // 1. Try Express backend if reachable (with 2s timeout)
  const backendUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 2000)
    const params = new URLSearchParams({ city, groupType, startDate, endDate })

    const backendRes = await fetch(`${backendUrl}/api/city-info?${params}`, {
      signal: controller.signal,
      cache: 'no-store',
    })
    clearTimeout(timeoutId)

    if (backendRes.ok) {
      const backendData = await backendRes.json()
      if (backendData.photos && backendData.photos.length > 0) {
        return NextResponse.json(backendData)
      }
    }
  } catch {}

  // 2. Fallback: Fetch direct Groq city info + Wikipedia photos in parallel
  console.log(`[CityInfo API] Generating direct guide and photos for ${city}...`)
  const [photos, cityDetails] = await Promise.all([
    fetchDestinationPhotos(city),
    generateCityDetails(city, groupType, startDate, endDate),
  ])

  // Attach photos to attractions where matching
  const attractionsWithPhotos = await Promise.all(
    (cityDetails.attractions || []).map(async (att: any, idx: number) => {
      let img = att.imageUrl
      if (!img) {
        img = await fetchAttractionImage(att.name, city)
      }
      if (!img && photos[idx + 1]) {
        img = photos[idx + 1].src.large || photos[idx + 1].src.medium
      }
      return {
        ...att,
        imageUrl: img,
      }
    })
  )

  return NextResponse.json({
    ...cityDetails,
    attractions: attractionsWithPhotos,
    photos,
  })
}

async function generateCityDetails(city: string, groupType: string, startDate: string, endDate: string) {
  const apiKey = process.env.GROQ_API_KEY
  const prompt = `Provide comprehensive city travel information for "${city}" for a ${groupType} trip${startDate ? ` from ${startDate} to ${endDate}` : ''}.
Return RAW JSON ONLY:
{
  "destination": "${city}",
  "country": "Country name",
  "overview": "2-3 engaging sentences about ${city}",
  "bestTime": "Best months/season to visit",
  "currency": "Currency name and code (e.g. Indian Rupee - INR)",
  "language": "Official language(s)",
  "weatherSummary": "Typical weather during travel dates or season",
  "attractions": [
    { "name": "Real Landmark 1", "description": "Specific one-line description" },
    { "name": "Real Landmark 2", "description": "Specific one-line description" },
    { "name": "Real Landmark 3", "description": "Specific one-line description" },
    { "name": "Real Landmark 4", "description": "Specific one-line description" },
    { "name": "Real Landmark 5", "description": "Specific one-line description" }
  ],
  "localFood": ["Famous Dish 1", "Famous Dish 2", "Famous Dish 3", "Famous Dish 4"],
  "safetyTips": ["Practical safety advice 1", "Practical safety advice 2", "Practical safety advice 3"],
  "transportTips": ["Transit tip 1", "Transit tip 2", "Transit tip 3"]
}`

  if (apiKey && apiKey.length > 20) {
    for (const model of CANDIDATE_MODELS) {
      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'system',
                content: 'You are a professional travel writer. Return ONLY valid JSON with real locations and attractions — no markdown, no code fences.',
              },
              { role: 'user', content: prompt },
            ],
            temperature: 0.5,
            max_tokens: 2000,
          }),
        })

        if (res.ok) {
          const data = await res.json()
          const content = data?.choices?.[0]?.message?.content || ''
          const clean = content.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim()
          const start = clean.indexOf('{')
          const end = clean.lastIndexOf('}')
          if (start !== -1 && end !== -1) {
            const parsed = JSON.parse(clean.slice(start, end + 1))
            if (parsed.country && parsed.overview && Array.isArray(parsed.attractions)) {
              return parsed
            }
          }
        }
      } catch {}
    }
  }

  // Static fallback
  return {
    destination: city,
    country: 'Travel Destination',
    overview: `${city} is an extraordinary destination known for its iconic heritage, captivating cultural experiences, and renowned hospitality.`,
    bestTime: 'October to March',
    currency: 'Local Currency',
    language: 'Local Language',
    weatherSummary: 'Pleasant and temperate weather suitable for sightseeing.',
    attractions: [
      { name: `${city} Historic Core`, description: 'Iconic architectural marvels and heritage monuments.' },
      { name: `${city} Central Plaza`, description: 'Vibrant local life and open-air pedestrian avenues.' },
      { name: `${city} Heritage Museum`, description: 'Art, cultural archives, and royal historical collections.' },
      { name: `${city} Gardens`, description: 'Serene botanical landscape and peaceful walking paths.' },
      { name: `${city} Traditional Bazaar`, description: 'Bustling artisan crafts, textiles, and street delicacies.' },
    ],
    localFood: ['Regional Specialty Dish', 'Famous Street Food', 'Traditional Dessert', 'Artisan Beverage'],
    safetyTips: ['Keep emergency numbers saved', 'Stay aware in crowded market hubs', 'Use licensed transport'],
    transportTips: ['Utilize city rail and express transit', 'Book registered rideshares', 'Carry small local change'],
  }
}
