import { NextRequest, NextResponse } from 'next/server'

// Priority order of available high-performance Groq models
const CANDIDATE_MODELS = [
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'allam-2-7b',
  'llama-3.1-8b-instant',
]

// Destination-specific curated realistic itineraries for fallback when offline/unreachable
const CURATED_DESTINATIONS: Record<string, { overview: string; tips: string[]; days: Array<{ title: string; activities: any[]; meals: any }> }> = {
  tokyo: {
    overview: 'An unforgettable journey through Tokyo blending historic shrines, neon-lit futuristic districts, world-class culinary experiences, and vibrant neighborhood culture.',
    tips: [
      'Get a Welcome Suica or Pasmo card on your phone for seamless subway navigation',
      'Make reservations for popular restaurants (ramen, omakase, themed cafes) at least 1-2 weeks in advance',
      'Carry cash (¥1000 and ¥100 coins) as smaller ramen shops, shrines, and vending machines prefer cash',
      'Visit shrines early around 8:00 AM to enjoy serene atmospheres before tour groups arrive',
    ],
    days: [
      {
        title: 'Historic Asakusa & Modern Akihabara & Ueno',
        activities: [
          { time: '08:30 AM', activity: 'Senso-ji Temple & Nakamise-dori shopping street', location: 'Asakusa', duration: '2.5 hours', tips: ['Pick up fresh ningyo-yaki pastries', 'Walk through the iconic Kaminarimon Gate'] },
          { time: '11:30 AM', activity: 'Ueno Onshi Park & Tokyo National Museum', location: 'Ueno, Taito', duration: '2 hours', tips: ['Visit the tranquil Shinobazu Pond'] },
          { time: '02:30 PM', activity: 'Explore Akihabara Electric Town & anime cultural stores', location: 'Akihabara', duration: '2.5 hours', tips: ['Browse Mandarake Complex and Yodobashi Camera'] },
          { time: '06:00 PM', activity: 'Tokyo Skytree observation deck & sunset skyline', location: 'Oshiage, Sumida', duration: '2 hours', tips: ['Book Tembo Deck tickets ahead for sunset timing'] },
        ],
        meals: {
          breakfast: 'Traditional matcha and melonpan at Kagetsudo Asakusa',
          lunch: 'Tonkatsu Yamabe in Okachimachi or Ueno',
          dinner: 'Ramen Street inside Tokyo Station (Rokurinsha tsukemen)',
        },
      },
      {
        title: 'Meiji Jingu, Harajuku, Omotesando & Shibuya Crossing',
        activities: [
          { time: '08:30 AM', activity: 'Meiji Jingu Shrine peaceful forest walk', location: 'Yoyogi Park, Shibuya', duration: '2 hours', tips: ['Write a wish on an Ema wooden plaque', 'Enjoy the majestic cedar forest path'] },
          { time: '11:00 AM', activity: 'Takeshita Street & Omotesando architecture walk', location: 'Harajuku / Omotesando', duration: '2.5 hours', tips: ['Try artisanal crepe and check trendy cat street boutiques'] },
          { time: '02:30 PM', activity: 'Shibuya Crossing & Shibuya Sky Rooftop Observation', location: 'Shibuya Scramble', duration: '2.5 hours', tips: ['Take photos from the glass corner at Shibuya Sky'] },
          { time: '06:30 PM', activity: 'Evening stroll through Nonbei Yokocho (Drinkers Alley)', location: 'Shibuya', duration: '2 hours', tips: ['Experience authentic tiny yakitori bars'] },
        ],
        meals: {
          breakfast: 'Fluffy Japanese soufflé pancakes at A Happy Pancake Omotesando',
          lunch: 'Afuri Ramen (Yuzu Shio broth) in Harajuku',
          dinner: 'Kushikatsu & craft beers in Ebisu Yokocho',
        },
      },
      {
        title: 'Tsukiji Market, Ginza Luxury & Roppongi Views',
        activities: [
          { time: '08:00 AM', activity: 'Tsukiji Outer Market street food tasting tour', location: 'Tsukiji, Chuo', duration: '2.5 hours', tips: ['Sample fresh tamagoyaki, wagyu skewers, and fresh uni'] },
          { time: '11:00 AM', activity: 'Ginza shopping district & Ginza Six rooftop garden', location: 'Ginza', duration: '2.5 hours', tips: ['Visit the 12-story Itoya stationery store'] },
          { time: '02:30 PM', activity: 'Mori Art Museum & Roppongi Hills Observation Deck', location: 'Roppongi', duration: '2.5 hours', tips: ['View contemporary art followed by iconic Tokyo Tower vista'] },
          { time: '06:30 PM', activity: 'Tokyo Tower evening illumination walk', location: 'Minato City', duration: '2 hours', tips: ['Walk through Shiba Park for postcard views'] },
        ],
        meals: {
          breakfast: 'Fresh Kaisendon (sashimi bowl) at Tsukiji Sushiko',
          lunch: 'Ginza Kagari (famous chicken paitan ramen)',
          dinner: 'Gonpachi Nishi-Azabu (the Kill Bill inspired izakaya)',
        },
      },
      {
        title: 'Shinjuku Neon, Gyoen Garden & Omoide Yokocho',
        activities: [
          { time: '09:00 AM', activity: 'Shinjuku Gyoen National Garden stroll', location: 'Shinjuku', duration: '2.5 hours', tips: ['Explore traditional Japanese, English, and French gardens'] },
          { time: '12:00 PM', activity: 'Tokyo Metropolitan Government Building Free Observatory', location: 'Nishi-Shinjuku', duration: '1.5 hours', tips: ['Catch views of Mount Fuji on a clear morning'] },
          { time: '02:30 PM', activity: 'Interactive exhibits at TeamLab Planets Toyosu', location: 'Toyosu', duration: '2.5 hours', tips: ['Wear shorts or rollable pants as you walk through water'] },
          { time: '07:00 PM', activity: 'Omoide Yokocho & Kabukicho neon lights night walk', location: 'Shinjuku', duration: '2.5 hours', tips: ['Watch the giant Godzilla head in Kabukicho'] },
        ],
        meals: {
          breakfast: 'Bakery pastries and siphon coffee at Paul Bassett Shinjuku',
          lunch: 'Udon Shin (handmade warm dipping udon with tempura)',
          dinner: 'Yakitori skewers under the lanterns in Memory Lane (Omoide Yokocho)',
        },
      },
      {
        title: 'Day Trip to Kamakura or Yokohama Bay',
        activities: [
          { time: '09:00 AM', activity: 'Kotoku-in Great Buddha & Hase-dera Temple', location: 'Kamakura, Kanagawa', duration: '3 hours', tips: ['Ride the vintage Enoden coastal train'] },
          { time: '01:00 PM', activity: 'Kamakura Komachi-dori street shopping and snacks', location: 'Kamakura', duration: '2 hours', tips: ['Try purple sweet potato soft serve ice cream'] },
          { time: '04:00 PM', activity: 'Yokohama Minato Mirai waterfront and Red Brick Warehouse', location: 'Yokohama', duration: '2.5 hours', tips: ['Enjoy the sea breeze and harbor sunset views'] },
          { time: '07:30 PM', activity: 'Chinatown illuminated gates and dim sum walk', location: 'Yokohama Chinatown', duration: '2 hours', tips: ['Taste soup dumplings and roasted chestnuts'] },
        ],
        meals: {
          breakfast: 'Matcha latte and toast at Kamakura cafe',
          lunch: 'Whitebait shirasu-don rice bowl in Enoshima or Kamakura',
          dinner: 'Steamed soup dumplings (xiao long bao) in Yokohama Chinatown',
        },
      },
    ],
  },
  paris: {
    overview: 'A romantic, culture-steeped Parisian itinerary featuring grand royal landmarks, world-class art collections, charming bohemian neighborhoods, and exquisite bistro dining.',
    tips: [
      'Book timed-entry tickets for the Louvre and Eiffel Tower summit well in advance',
      'Use the Navigo Easy card or contactless Metro tickets for quick transit',
      'Always greet shopkeepers and waitstaff with "Bonjour" before asking questions',
      'Keep your phone and bags zipped and secure in busy Metro hubs and around tourist sights',
    ],
    days: [
      {
        title: 'The Royal Heart: Louvre, Tuileries & Palais-Royal',
        activities: [
          { time: '09:00 AM', activity: 'Louvre Museum masterpieces tour (Mona Lisa, Winged Victory, Venus de Milo)', location: '1st Arrondissement', duration: '3.5 hours', tips: ['Enter through the Porte des Lions to skip pyramid lines'] },
          { time: '01:00 PM', activity: 'Jardin des Tuileries stroll and green chair relaxation', location: 'Tuileries', duration: '1.5 hours', tips: ['Grab a baguette and sit by the central grand fountain'] },
          { time: '03:00 PM', activity: 'Palais-Royal Colonnes de Buren art installation & gardens', location: 'Place du Palais Royal', duration: '1.5 hours', tips: ['Great photo spot on the striped marble columns'] },
          { time: '05:30 PM', activity: 'Sunset Seine River Cruise departing from Pont Neuf', location: 'Pont Neuf', duration: '1.5 hours', tips: ['Ride the Vedettes du Pont Neuf for open-deck golden hour views'] },
        ],
        meals: {
          breakfast: 'Pain au chocolat and café crème at Café Kitsuné Palais Royal',
          lunch: 'Authentic French crêpe at Breizh Café Le Marais',
          dinner: 'Classic steak frites at historic Bouillon Chartier',
        },
      },
      {
        title: 'Eiffel Tower, Champ de Mars & Saint-Germain-des-Prés',
        activities: [
          { time: '09:00 AM', activity: 'Eiffel Tower ascent & Champ de Mars park views', location: '7th Arrondissement', duration: '2.5 hours', tips: ['Climb stairs to the 2nd floor for shorter wait times'] },
          { time: '12:00 PM', activity: 'Musée d’Orsay impressionist galleries (Monet, Van Gogh, Renoir)', location: 'Rue de la Légion d’Honneur', duration: '2.5 hours', tips: ['See the giant clock face overlooking the Seine river'] },
          { time: '03:30 PM', activity: 'Saint-Germain-des-Prés bookshops & Luxembourg Gardens', location: '6th Arrondissement', duration: '2 hours', tips: ['Relax near the Medici Fountain in Jardin du Luxembourg'] },
          { time: '06:30 PM', activity: 'Pont des Arts & Latin Quarter evening walk', location: 'Latin Quarter', duration: '2 hours', tips: ['Browse old books along Shakespeare and Company bookstore'] },
        ],
        meals: {
          breakfast: 'Fresh bakery croissants at Du Pain et des Idées',
          lunch: 'Croque Monsieur at iconic Café de Flore or Les Deux Magots',
          dinner: 'Traditional boeuf bourguignon at Le Procope (Paris’s oldest cafe)',
        },
      },
      {
        title: 'Bohemian Montmartre, Sacré-Cœur & Le Marais',
        activities: [
          { time: '09:00 AM', activity: 'Sacré-Cœur Basilica & panoramic view over Paris', location: 'Montmartre, 18th Arr.', duration: '2 hours', tips: ['Climb the basilica dome for the highest 360-degree vista'] },
          { time: '11:30 AM', activity: 'Place du Tertre artist square & historic vineyard walk', location: 'Montmartre', duration: '1.5 hours', tips: ['Look for the Maison Rose and busts of Dalida'] },
          { time: '02:00 PM', activity: 'Explore Le Marais historic courtyards & Place des Vosges', location: '4th Arrondissement', duration: '3 hours', tips: ['Visit Victor Hugo’s residence on Place des Vosges'] },
          { time: '06:00 PM', activity: 'Centre Pompidou modern art & rooftop terrace', location: 'Place Georges-Pompidou', duration: '2 hours', tips: ['Watch street performers on the plaza'] },
        ],
        meals: {
          breakfast: 'Espresso and brioche at Hardware Société Montmartre',
          lunch: 'World-famous pita falafel at L’As du Fallafel on Rue des Rosiers',
          dinner: 'Duck confit and natural wine at Chez Janou',
        },
      },
      {
        title: 'Day Trip to Palace of Versailles',
        activities: [
          { time: '08:30 AM', activity: 'RER C train transit to Château de Versailles', location: 'Versailles', duration: '1 hour', tips: ['Board at Saint-Michel or Champs de Mars'] },
          { time: '09:45 AM', activity: 'Hall of Mirrors and Royal Apartments tour', location: 'Palace of Versailles', duration: '2.5 hours', tips: ['Get passport ticket with audio guide'] },
          { time: '01:00 PM', activity: 'Versailles Grand Gardens, Musical Fountains & Grand Canal', location: 'Versailles Park', duration: '2.5 hours', tips: ['Rent a golf cart or bicycle to reach Marie Antoinette’s estate'] },
          { time: '05:00 PM', activity: 'Return to Paris & evening illumination at Arc de Triomphe', location: 'Place Charles de Gaulle', duration: '2 hours', tips: ['Climb to the top of Arc de Triomphe for Champs-Élysées night lights'] },
        ],
        meals: {
          breakfast: 'Grab-and-go baguette sandwich for the train ride',
          lunch: 'La Flottille brasserie beside the Grand Canal in Versailles',
          dinner: 'French onion soup and duck breast in the 8th Arrondissement',
        },
      },
      {
        title: 'Île de la Cité, Sainte-Chapelle & Canal Saint-Martin',
        activities: [
          { time: '09:00 AM', activity: 'Sainte-Chapelle glowing stained-glass windows', location: 'Île de la Cité', duration: '1.5 hours', tips: ['Visit on a sunny morning for dazzling kaleidoscopic light'] },
          { time: '11:00 AM', activity: 'Notre-Dame Cathedral exterior and Île Saint-Louis', location: '4th Arrondissement', duration: '2 hours', tips: ['Get famous Berthillon artisanal ice cream on the island'] },
          { time: '02:30 PM', activity: 'Canal Saint-Martin footbridges & trendy designer boutiques', location: '10th Arrondissement', duration: '2.5 hours', tips: ['Sit along the water locks where Amélie skipped stones'] },
          { time: '06:30 PM', activity: 'Sunset aperitif at rooftop bar overlooking the Eiffel Tower', location: 'Galeries Lafayette Rooftop', duration: '2 hours', tips: ['Free rooftop terrace access with panoramic city view'] },
        ],
        meals: {
          breakfast: 'Almond croissants from Stohrer (oldest bakery in Paris)',
          lunch: 'Galettes and cider at Crêperie Brocéliande',
          dinner: 'Celebratory French dinner at Le Train Bleu or bistro Paul Bert',
        },
      },
    ],
  },
}

function generateSmartFallback(destination: string, days: number, groupType: string = 'solo') {
  const destLower = destination.toLowerCase().trim()
  
  // Check if we have tailored curated plans
  for (const [key, data] of Object.entries(CURATED_DESTINATIONS)) {
    if (destLower.includes(key)) {
      const selectedDays = data.days.slice(0, Math.min(days, data.days.length)).map((d, idx) => ({
        day: idx + 1,
        title: d.title,
        activities: d.activities,
        meals: d.meals,
      }))

      // If requested days exceed prebuilt, dynamically extend with thematic days
      while (selectedDays.length < days) {
        const nextDayNum = selectedDays.length + 1
        selectedDays.push({
          day: nextDayNum,
          title: `Day ${nextDayNum} - Neighborhood Hidden Gems & Local Culture`,
          activities: [
            { time: '09:30 AM', activity: `Explore artisan markets and scenic gardens in ${destination}`, location: `${destination} Arts Quarter`, duration: '2.5 hours', tips: ['Browse unique souvenirs and local crafts'] },
            { time: '01:30 PM', activity: 'Visit scenic landmark viewpoint and historic architecture', location: `${destination} Heritage Center`, duration: '2 hours', tips: ['Check for photography perspectives'] },
            { time: '05:00 PM', activity: 'Leisurely evening walk and cultural show or sunset lookout', location: `${destination} Promenade`, duration: '2 hours', tips: ['Check evening schedules ahead of time'] },
          ],
          meals: {
            breakfast: 'Local bakery and specialty cafe',
            lunch: `Traditional ${destination} regional delicacies`,
            dinner: 'Atmospheric local restaurant with outdoor terrace',
          },
        })
      }

      return {
        destination,
        totalDays: days,
        itinerary: selectedDays,
        overview: data.overview,
        tips: data.tips,
      }
    }
  }

  // Generic realistic fallback for other destinations
  const fallbackItinerary = []
  for (let i = 1; i <= days; i++) {
    fallbackItinerary.push({
      day: i,
      title: i === 1 
        ? `Day 1 - Arrival, Landmark Highlights & First Impressions` 
        : i === days 
        ? `Day ${i} - Souvenir Hunting, Scenic Views & Farewell Dinner` 
        : `Day ${i} - Cultural Discovery & Neighborhood Exploration`,
      activities: [
        {
          time: '09:00 AM',
          activity: i === 1 ? `Walking orientation tour of ${destination}'s main square and iconic architecture` : `Visit premier cultural museums and botanical gardens`,
          location: `${destination} Historic Center`,
          duration: '2.5 hours',
          tips: ['Arrive early to beat mid-day tourist crowds', 'Wear comfortable walking shoes'],
        },
        {
          time: '01:30 PM',
          activity: `Explore artisan markets and authentic neighborhood streets`,
          location: `${destination} Old Town Quarter`,
          duration: '2.5 hours',
          tips: ['Look for family-run workshops and local craft makers'],
        },
        {
          time: '05:30 PM',
          activity: `Sunset viewpoint at scenic overlook and leisurely evening stroll`,
          location: `${destination} Promenade / Panorama View`,
          duration: '2 hours',
          tips: ['Golden hour offers the best lighting for photos'],
        },
      ],
      meals: {
        breakfast: `Popular local breakfast cafe in central ${destination}`,
        lunch: `Authentic regional tavern serving ${destination} specialties`,
        dinner: `Acclaimed local bistro with seasonal tasting menu`,
      },
    })
  }

  return {
    destination,
    totalDays: days,
    itinerary: fallbackItinerary,
    overview: `An expertly tailored ${days}-day itinerary in ${destination} designed for a seamless ${groupType} adventure featuring iconic landmarks, authentic dining, and cultural highlights.`,
    tips: [
      `Download offline maps of ${destination} on Google Maps for stress-free walking`,
      'Book popular museum and landmark tickets online in advance to bypass long ticket queues',
      'Learn key polite phrases in the local language to connect with residents',
      'Keep local currency handy for smaller markets, street food stalls, and transport',
    ],
  }
}

function parseJsonSafe(raw: string): any {
  if (!raw || typeof raw !== 'string') return null
  
  // Clean markdown code blocks
  const clean = raw.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim()
  const start = clean.indexOf('{')
  if (start === -1) return null

  // 1. Try complete string slice
  const end = clean.lastIndexOf('}')
  if (end > start) {
    try {
      return JSON.parse(clean.slice(start, end + 1))
    } catch {}
  }

  // 2. Truncation repair: Find last closed day inside "itinerary": [...]
  const itineraryIdx = clean.indexOf('"itinerary"')
  if (itineraryIdx !== -1) {
    // Find the last "day": N or "meals": { ... } object closing brace
    let searchArea = clean.slice(start)
    let lastValidClose = -1
    let depth = 0
    let inString = false
    let escape = false

    for (let i = 0; i < searchArea.length; i++) {
      const char = searchArea[i]
      if (escape) {
        escape = false
        continue
      }
      if (char === '\\') {
        escape = true
        continue
      }
      if (char === '"') {
        inString = !inString
        continue
      }
      if (inString) continue

      if (char === '{') depth++
      else if (char === '}') {
        depth--
        // Depth 2 corresponds to a day object inside the itinerary array
        if (depth === 1) {
          lastValidClose = i
        }
      }
    }

    if (lastValidClose !== -1) {
      const repaired = searchArea.slice(0, lastValidClose + 1) + ']}'
      try {
        return JSON.parse(repaired)
      } catch {}
    }
  }

  return null
}

export async function POST(req: NextRequest) {
  try {
    const { destination, days, groupType, startDate, endDate } = await req.json()

    if (!destination || !days) {
      return NextResponse.json(
        { error: 'Destination and days are required' },
        { status: 400 }
      )
    }

    const requestedDays = Math.min(Math.max(Number(days) || 3, 1), 14)
    const travelerContext = groupType ? `for a ${groupType} trip` : 'for travelers'
    const datesContext = startDate && endDate ? `from ${startDate} to ${endDate}` : ''

    const prompt = `You are a world-class travel curator and local guide. Create an exceptionally detailed, accurate, and realistic ${requestedDays}-day travel itinerary for "${destination}" ${travelerContext} ${datesContext}.

CRITICAL REQUIREMENTS:
1. Provide REAL, EXISTING, ACCURATE landmarks, specific attractions, neighborhoods, streets, and named sights in ${destination}. Do NOT use generic terms like "City Center", "Local Museum", or "Historic District" — use actual place names (e.g., in Tokyo: Senso-ji, Meiji Shrine, Shibuya Scramble; in Paris: Louvre, Montmartre, Sainte-Chapelle; in Rome: Colosseum, Trastevere, Pantheon).
2. For meal recommendations, name REAL dishes, local specialties, or famous food streets/markets in ${destination} (e.g. Tsukiji Market, Breizh Café, trattorias in Trastevere).
3. Ensure realistic timing, logical geographic grouping of attractions per day so travelers aren't zig-zagging across the city.
4. Output STRICT, VALID JSON ONLY. No markdown formatting, no commentary, no backticks.

Output JSON Structure:
{
  "destination": "${destination}",
  "totalDays": ${requestedDays},
  "overview": "2-3 vivid sentences describing what makes this trip in ${destination} special",
  "tips": [
    "Specific local insider tip 1",
    "Specific local insider tip 2",
    "Specific transit/booking tip 3",
    "Specific dining or cultural etiquette tip 4"
  ],
  "itinerary": [
    {
      "day": 1,
      "title": "Day 1 - Specific Thematic Title (e.g. Historic Heart & Sacred Shrines)",
      "activities": [
        {
          "time": "09:00 AM",
          "activity": "Specific real activity description",
          "location": "Exact real place name and neighborhood",
          "duration": "2 hours",
          "tips": ["Actionable tip 1", "Actionable tip 2"]
        },
        {
          "time": "01:30 PM",
          "activity": "Specific real afternoon activity",
          "location": "Exact real place name",
          "duration": "2.5 hours",
          "tips": ["Helpful tip"]
        },
        {
          "time": "05:30 PM",
          "activity": "Specific sunset or evening activity",
          "location": "Exact real place name",
          "duration": "2 hours",
          "tips": ["Evening tip"]
        }
      ],
      "meals": {
        "breakfast": "Specific local cafe/bakery or regional breakfast item",
        "lunch": "Specific local restaurant, market or specialty dish",
        "dinner": "Specific dining district or authentic local eatery"
      }
    }
  ]
}`

    const apiKey = process.env.GROQ_API_KEY
    console.log(`[Itinerary API] Generating plan for ${destination} (${requestedDays} days). GROQ_API_KEY present:`, !!apiKey)

    if (apiKey && apiKey.length > 20) {
      // Try candidate models in order until one succeeds
      for (const model of CANDIDATE_MODELS) {
        try {
          console.log(`[Itinerary API] Attempting Groq with model: ${model}`)
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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
                  content: 'You are an elite travel planner. You MUST generate authentic, hyper-accurate travel itineraries with real existing locations and restaurants. Respond with raw valid JSON only.',
                },
                {
                  role: 'user',
                  content: prompt,
                },
              ],
              temperature: 0.6,
              max_tokens: 3800,
            }),
          })

          if (groqRes.ok) {
            const data = await groqRes.json()
            const content = data?.choices?.[0]?.message?.content || ''
            
            const parsed = parseJsonSafe(content)
            if (parsed && parsed.itinerary && Array.isArray(parsed.itinerary) && parsed.itinerary.length > 0) {
              console.log(`✅ [Itinerary API] Successfully generated real itinerary with ${parsed.itinerary.length} days using ${model}`)
              return NextResponse.json(parsed)
            }
          } else {
            const errText = await groqRes.text()
            console.warn(`[Itinerary API] Model ${model} returned ${groqRes.status}: ${errText.slice(0, 120)}... trying next`)
          }
        } catch (err: any) {
          console.warn(`[Itinerary API] Model ${model} error:`, err?.message || err)
        }
      }
    }

    // If Groq is unavailable, return smart realistic destination-aware fallback
    console.warn(`[Itinerary API] Using realistic destination-aware fallback for ${destination}`)
    const smartData = generateSmartFallback(destination, requestedDays, groupType)
    return NextResponse.json(smartData)

  } catch (error: any) {
    console.error('Error in itinerary API:', error)
    return NextResponse.json(
      { error: 'Failed to generate itinerary', details: error?.message || 'Unknown error' },
      { status: 500 }
    )
  }
}
