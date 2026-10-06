/**
 * Photo Service (Pexels + Wikimedia Commons Fallback)
 * Fetches curated, authentic travel photos for destinations and specific attractions.
 * Works seamlessly even when PEXELS_API_KEY is not configured by utilizing
 * Wikimedia's official REST API for high-resolution destination photography.
 */

export interface PexelsPhoto {
  id:              number
  width:           number
  height:          number
  alt:             string
  url:             string          // Page URL for attribution
  src: {
    original:      string
    large2x:       string
    large:         string
    medium:        string
    small:         string
    portrait:      string
  }
  photographer:    string
  photographerUrl: string
}

const PEXELS_BASE = 'https://api.pexels.com/v1'

function pexelsHeaders() {
  const key = process.env.PEXELS_API_KEY
  if (!key) throw new Error('PEXELS_API_KEY is not configured')
  return { Authorization: key }
}

/**
 * Search Pexels API
 */
export async function searchCityPhotos(
  city: string,
  perPage = 6,
  landscape = true,
): Promise<PexelsPhoto[]> {
  const query       = encodeURIComponent(`${city} travel city`)
  const orientation = landscape ? '&orientation=landscape' : ''
  const url         = `${PEXELS_BASE}/search?query=${query}&per_page=${perPage}&page=1${orientation}`

  const res = await fetch(url, { headers: pexelsHeaders() })
  if (!res.ok) {
    throw new Error(`Pexels API error: ${res.status} ${res.statusText}`)
  }

  const data = await res.json() as { photos: any[] }

  return (data.photos ?? []).map((p: any): PexelsPhoto => ({
    id:              p.id,
    width:           p.width,
    height:          p.height,
    alt:             p.alt || `${city} travel photo`,
    url:             p.url,
    src:             p.src,
    photographer:    p.photographer,
    photographerUrl: p.photographer_url,
  }))
}

/**
 * Fetch real destination photos from Wikipedia & Wikimedia Commons API
 * Works globally for any city (e.g. Lucknow, Tokyo, Paris, Bali, Rome, etc.)
 */
export async function getWikimediaPhotos(city: string): Promise<PexelsPhoto[]> {
  const photos: PexelsPhoto[] = []
  const seenUrls = new Set<string>()

  try {
    // 1. Direct city page image
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(city)}`
    const summaryRes = await fetch(summaryUrl, { headers: { 'User-Agent': 'BagitUpTravelApp/1.0 (contact@bagitup.app)' } })
    if (summaryRes.ok) {
      const summaryData = (await summaryRes.json()) as any
      const mainImg = summaryData.thumbnail?.source || summaryData.originalimage?.source
      if (mainImg) {
        photos.push({
          id: Math.abs(city.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0)),
          width: summaryData.originalimage?.width || 1200,
          height: summaryData.originalimage?.height || 800,
          alt: `${summaryData.title} - ${city}`,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(summaryData.title)}`,
          src: {
            original: mainImg,
            large2x:  mainImg,
            large:    mainImg,
            medium:   summaryData.thumbnail?.source || mainImg,
            small:    summaryData.thumbnail?.source || mainImg,
            portrait: mainImg,
          },
          photographer: `Wikimedia / ${summaryData.title}`,
          photographerUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(summaryData.title)}`,
        })
        seenUrls.add(mainImg)
      }
    }
  } catch (err) {
    console.warn(`[PhotoService] Wikipedia summary error for ${city}:`, err)
  }

  try {
    // 2. Search related landmark pages in that destination
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages|extracts&piprop=original|thumbnail&pithumbsize=1200&generator=search&gsrsearch=${encodeURIComponent(`${city} tourism landmark architecture`)}&gsrlimit=10`
    const searchRes = await fetch(searchUrl, { headers: { 'User-Agent': 'BagitUpTravelApp/1.0 (contact@bagitup.app)' } })
    if (searchRes.ok) {
      const searchData = (await searchRes.json()) as any
      const pages = Object.values(searchData.query?.pages || {}) as any[]

      for (const page of pages) {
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
            id: page.pageid || Math.floor(Math.random() * 1000000),
            width: page.original?.width || 1200,
            height: page.original?.height || 800,
            alt: `${page.title} in ${city}`,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
            src: {
              original: thumbSrc,
              large2x:  thumbSrc,
              large:    thumbSrc,
              medium:   page.thumbnail?.source || thumbSrc,
              small:    page.thumbnail?.source || thumbSrc,
              portrait: thumbSrc,
            },
            photographer: `Wikimedia / ${page.title}`,
            photographerUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
          })
        }
      }
    }
  } catch (err) {
    console.warn(`[PhotoService] Wikipedia search error for ${city}:`, err)
  }

  return photos
}

/**
 * Fetch a specific attraction photograph
 */
export async function getAttractionPhoto(attractionName: string, city: string): Promise<string | null> {
  try {
    // Try Wikipedia summary for attraction name directly
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(attractionName)}`
    const res = await fetch(url, { headers: { 'User-Agent': 'BagitUpTravelApp/1.0' } })
    if (res.ok) {
      const data = (await res.json()) as any
      const img = data.originalimage?.source || data.thumbnail?.source
      if (img && !img.includes('Map') && !img.includes('Flag')) return img
    }

    // Fallback: search Wikipedia
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original|thumbnail&pithumbsize=800&generator=search&gsrsearch=${encodeURIComponent(`${attractionName} ${city}`)}&gsrlimit=3`
    const searchRes = await fetch(searchUrl, { headers: { 'User-Agent': 'BagitUpTravelApp/1.0 (contact@bagitup.app)' } })
    if (searchRes.ok) {
      const searchData = (await searchRes.json()) as any
      const pages = Object.values(searchData.query?.pages || {}) as any[]
      for (const p of pages) {
        const src = p.thumbnail?.source || p.original?.source
        if (src && !src.includes('Map') && !src.includes('Flag')) return src
      }
    }
  } catch {}
  return null
}

/**
 * Curated list of destination photos.
 * Uses Pexels if available; falls back to Wikimedia Commons automatically.
 */
export async function getCityPhotos(city: string): Promise<PexelsPhoto[]> {
  // 1. If Pexels configured, try Pexels first
  if (process.env.PEXELS_API_KEY) {
    try {
      const [landscapes, landmarks] = await Promise.all([
        searchCityPhotos(city, 4, true),
        searchCityPhotos(`${city} landmark`, 2, false),
      ])
      const seen = new Set<number>()
      const pexelsResults = [...landscapes, ...landmarks].filter((p) => {
        if (seen.has(p.id)) return false
        seen.add(p.id)
        return true
      })
      if (pexelsResults.length >= 2) {
        return pexelsResults
      }
    } catch (err: any) {
      console.warn(`[PhotoService] Pexels failed for ${city}:`, err.message)
    }
  }

  // 2. Wikimedia Commons high-resolution photography
  console.log(`[PhotoService] Fetching Wikimedia travel photos for ${city}...`)
  const wikiPhotos = await getWikimediaPhotos(city)
  if (wikiPhotos.length > 0) {
    return wikiPhotos
  }

  // 3. Unsplash fallback
  return [
    {
      id: 101,
      width: 1920,
      height: 1080,
      alt: `${city} Cityscape`,
      url: `https://unsplash.com/s/photos/${encodeURIComponent(city)}`,
      src: {
        original: `https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80`,
        large2x:  `https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80`,
        large:    `https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80`,
        medium:   `https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80`,
        small:    `https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80`,
        portrait: `https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80`,
      },
      photographer: 'Unsplash Travel Community',
      photographerUrl: 'https://unsplash.com',
    },
  ]
}

export function pexelsAvailable(): boolean {
  return !!process.env.PEXELS_API_KEY
}
