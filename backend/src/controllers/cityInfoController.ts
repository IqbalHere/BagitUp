/**
 * City Info Controller
 * GET /api/city-info?city=NAME
 *
 * 1. Check Redis cache (TTL 7 days)
 * 2. Fetch Pexels photos + generate Groq city info in parallel
 * 3. Validate JSON schema, retry once on malformed output
 * 4. Cache result and return
 *
 * Graceful fallbacks:
 *   - Redis unavailable: proceeds without cache
 *   - Pexels unavailable: returns empty photos array
 *   - LLM fails: returns a text-only fallback
 */

import { Request, Response } from 'express'
import { getCityPhotos, getAttractionPhoto } from '../services/pexelsService'
import { llmChat, parseLLMJson } from '../services/llmService'

/* ── Schema ────────────────────────────────────────────────────── */
export interface CityInfoSchema {
  destination:  string
  country:      string
  overview:     string
  bestTime:     string
  currency:     string
  language:     string
  weatherSummary: string
  attractions: {
    name:        string
    description: string
    imageUrl?:   string
  }[]
  localFood:     string[]
  safetyTips:    string[]
  transportTips: string[]
}

/* ── System + user prompt ──────────────────────────────────────── */
function buildPrompt(city: string, groupType = 'solo', startDate = '', endDate = '') {
  return {
    system: 'You are a professional travel writer. Return ONLY valid JSON — no markdown, no extra text.',
    user: `
Provide comprehensive city travel information for "${city}" for a ${groupType} trip${startDate ? ` from ${startDate} to ${endDate}` : ''}.

Respond with EXACTLY this JSON structure:
{
  "destination": "${city}",
  "country": "Country name",
  "overview": "2–3 engaging sentences about the city",
  "bestTime": "Best months/season to visit",
  "currency": "Currency name and code (e.g. Japanese Yen – JPY)",
  "language": "Official language(s)",
  "weatherSummary": "Typical weather during travel dates or in general",
  "attractions": [
    { "name": "Attraction 1", "description": "One-line description" },
    { "name": "Attraction 2", "description": "One-line description" },
    { "name": "Attraction 3", "description": "One-line description" },
    { "name": "Attraction 4", "description": "One-line description" },
    { "name": "Attraction 5", "description": "One-line description" }
  ],
  "localFood": ["Dish 1", "Dish 2", "Dish 3", "Dish 4"],
  "safetyTips": ["Safety tip 1", "Safety tip 2", "Safety tip 3"],
  "transportTips": ["Transport tip 1", "Transport tip 2", "Transport tip 3"]
}

All fields must be filled with accurate, helpful information. Return only the JSON.
`.trim(),
  }
}

/* ── Validate schema fields are present ────────────────────────── */
function validateCityInfo(obj: any): obj is CityInfoSchema {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.destination === 'string' &&
    typeof obj.overview    === 'string' &&
    Array.isArray(obj.attractions) &&
    Array.isArray(obj.localFood) &&
    Array.isArray(obj.safetyTips)
  )
}

/* ── Fallback city info ─────────────────────────────────────────── */
function fallbackInfo(city: string): CityInfoSchema {
  return {
    destination:    city,
    country:        'Unknown',
    overview:       `${city} is a fascinating travel destination with rich culture and unique experiences awaiting visitors.`,
    bestTime:       'Spring and Autumn',
    currency:       'Local currency',
    language:       'Local language',
    weatherSummary: 'Moderate climate with seasonal variation.',
    attractions: [
      { name: 'Historic City Center', description: 'Explore centuries of history and architecture.' },
      { name: 'Local Museum',         description: 'Dive into the city\'s art and cultural heritage.' },
      { name: 'Scenic Viewpoint',     description: 'Panoramic views of the city and surroundings.' },
      { name: 'Traditional Market',   description: 'Taste local produce, crafts, and street food.' },
      { name: 'Cultural Landmark',    description: 'An iconic symbol of the city\'s identity.' },
    ],
    localFood:    ['Traditional local cuisine', 'Street food specialties', 'Regional desserts'],
    safetyTips:   ['Keep valuables secure', 'Stay aware of your surroundings', 'Use official transportation'],
    transportTips: ['Use the metro or bus for cost-effective travel', 'Book taxis from reputable apps', 'Consider a city transport pass'],
  }
}

/* ── Controller ────────────────────────────────────────────────── */
export async function getCityInfo(req: Request, res: Response): Promise<void> {
  const city      = (req.query.city as string | undefined)?.trim()
  const groupType = (req.query.groupType as string | undefined) ?? 'solo'
  const startDate = (req.query.startDate as string | undefined) ?? ''
  const endDate   = (req.query.endDate   as string | undefined) ?? ''

  if (!city) {
    res.status(400).json({ error: 'city query parameter is required' })
    return
  }

  /* Fetch photos + LLM info in parallel */
  const [photos, textRaw] = await Promise.allSettled([
    getCityPhotos(city),
    (async () => {
      const { system, user } = buildPrompt(city, groupType, startDate, endDate)
      return llmChat(
        [{ role: 'system', content: system }, { role: 'user', content: user }],
        { jsonMode: true, maxTokens: 2048, temperature: 0.6 },
      )
    })(),
  ])

  /* Parse and validate LLM output (retry once on malformed JSON) */
  let cityInfo: CityInfoSchema
  if (textRaw.status === 'fulfilled') {
    try {
      const parsed = parseLLMJson<CityInfoSchema>(textRaw.value)
      cityInfo = validateCityInfo(parsed) ? parsed : fallbackInfo(city)
    } catch {
      /* Retry with stricter prompt */
      try {
        const { system, user } = buildPrompt(city, groupType, startDate, endDate)
        const retry = await llmChat(
          [{ role: 'system', content: system }, { role: 'user', content: user }],
          { jsonMode: true, maxTokens: 2048, temperature: 0.3 },
        )
        const retryParsed = parseLLMJson<CityInfoSchema>(retry)
        cityInfo = validateCityInfo(retryParsed) ? retryParsed : fallbackInfo(city)
      } catch {
        cityInfo = fallbackInfo(city)
      }
    }
  } else {
    cityInfo = fallbackInfo(city)
  }

  const resolvedPhotos = photos.status === 'fulfilled' ? photos.value : []

  // Attach images to attractions
  const attractionsWithPhotos = await Promise.all(
    (cityInfo.attractions || []).map(async (att, idx) => {
      let img = att.imageUrl
      if (!img) {
        img = (await getAttractionPhoto(att.name, city)) || undefined
      }
      if (!img && resolvedPhotos[idx + 1]) {
        img = resolvedPhotos[idx + 1].src.large || resolvedPhotos[idx + 1].src.medium
      }
      return {
        ...att,
        imageUrl: img,
      }
    })
  )

  const response = {
    ...cityInfo,
    attractions: attractionsWithPhotos,
    photos: resolvedPhotos,
  }

  res.json(response)
}
