import { NextRequest, NextResponse } from 'next/server'

const CANDIDATE_MODELS = [
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'allam-2-7b',
  'llama-3.1-8b-instant',
]

const CURATED_CITY_INFO: Record<string, any> = {
  tokyo: {
    country: 'Japan',
    overview: 'Tokyo is a vibrant metropolis that seamlessly marries ultra-modern skyscraper architecture and neon-lit entertainment hubs with tranquil historic temples, centuries-old shrines, and unmatched culinary perfection.',
    history: 'Originally a small fishing village named Edo, the city became the political center of Japan in 1603 under the Tokugawa shogunate and was renamed Tokyo ("Eastern Capital") in 1868 when Emperor Meiji moved the imperial seat here.',
    attractions: [
      'Senso-ji Temple & Kaminarimon in Asakusa',
      'Meiji Jingu Shrine and peaceful Yoyogi Forest',
      'Shibuya Scramble Crossing & Shibuya Sky',
      'Tsukiji Outer Market Food District',
      'Shinjuku Gyoen National Garden',
      'Tokyo Skytree & Solamachi Observation Deck',
    ],
    weather: {
      season: 'Temperate & Pleasant',
      temperature: '14-23°C',
      rainfall: 'Moderate to Dry',
    },
    safety: {
      rating: 'Extremely Safe',
      tips: [
        'Japan ranks among the safest nations in the world; walking alone at night is very safe',
        'Keep your passport or residence card with you at all times as legally required',
        'Take note of earthquake emergency exits and signage in transit hubs and hotels',
      ],
    },
    etiquette: {
      dos: [
        'Bow gently as a polite greeting and show of gratitude',
        'Take off your shoes before entering traditional ryokans, homes, and temple rooms',
        'Keep your phone on silent mode (manner mode) on subways and buses',
      ],
      donts: [
        'Never stick chopsticks vertically into a bowl of rice (associated with funerals)',
        'Avoid eating or drinking while walking down busy streets; finish food near the vendor',
        'Do not tip at restaurants or in taxis; exceptional service is standard and tipping can cause confusion',
      ],
    },
    language: {
      official: 'Japanese',
      useful_phrases: [
        { phrase: 'Hello / Good afternoon', translation: 'Konnichiwa (こんにちは)' },
        { phrase: 'Thank you very much', translation: 'Arigatou gozaimasu (ありがとうございます)' },
        { phrase: 'Excuse me / Sorry', translation: 'Sumimasen (すみません)' },
        { phrase: 'Where is...?', translation: '...wa doko desu ka? (...はどこですか？)' },
        { phrase: 'How much is this?', translation: 'Kore wa ikura desu ka? (これはいくらですか？)' },
      ],
    },
    transportation: {
      airport: 'Narita International (NRT) & Haneda Airport (HND)',
      public_transport: ['Tokyo Metro & Toei Subway', 'JR Yamanote Loop Line', 'Keisei Skyliner / Narita Express'],
      taxi_info: 'Clean and safe with automatic passenger doors; metered starting around ¥500',
    },
  },
  paris: {
    country: 'France',
    overview: 'Paris, the City of Light, captivates visitors with its world-renowned haute cuisine, historic boulevards engineered by Haussmann, bohemian artistic quarters, and iconic architectural monuments flanking the River Seine.',
    history: 'Founded in the 3rd century BC by the Parisii Celtic tribe on Île de la Cité, Paris grew into a flourishing Roman city (Lutetia) and subsequently evolved into the epicenter of the French Enlightenment and global culture.',
    attractions: [
      'Eiffel Tower & Champ de Mars',
      'Louvre Museum & Glass Pyramid',
      'Musée d’Orsay Impressionist Masterpieces',
      'Sacré-Cœur Basilica & Montmartre Artists Square',
      'Sainte-Chapelle Stained Glass & Notre-Dame',
      'Palais Garnier Opera House',
    ],
    weather: {
      season: 'Mild Maritime Climate',
      temperature: '12-22°C',
      rainfall: 'Moderate, occasional light showers',
    },
    safety: {
      rating: 'Safe (Exercise Standard City Caution)',
      tips: [
        'Watch out for pickpockets on busy Metro lines (especially Lines 1 and 4) and near the Eiffel Tower',
        'Decline clipboard petitions and string bracelet vendors near Sacré-Cœur and Tuileries',
        'Keep your smartphone in your front pocket or zipped bag in crowded stations',
      ],
    },
    etiquette: {
      dos: [
        'Always say "Bonjour" when entering a bakery, cafe, or shop before asking questions',
        'Dress smart-casual; Parisians appreciate neat and stylish everyday clothing',
        'Ask for the bill with "L’addition, s’il vous plaît" — waitstaff will never rush you',
      ],
      donts: [
        'Don’t speak loudly on public transit or in intimate restaurants',
        'Don’t order coffee with milk (café au lait) after a heavy dinner; order an espresso (café simple)',
        'Don’t touch produce at traditional street markets; let the vendor pick for you',
      ],
    },
    language: {
      official: 'French',
      useful_phrases: [
        { phrase: 'Hello / Good morning', translation: 'Bonjour' },
        { phrase: 'Thank you very much', translation: 'Merci beaucoup' },
        { phrase: 'Please', translation: 'S’il vous plaît' },
        { phrase: 'Do you speak English?', translation: 'Parlez-vous anglais ?' },
        { phrase: 'The bill, please', translation: 'L’addition, s’il vous plaît' },
      ],
    },
    transportation: {
      airport: 'Charles de Gaulle (CDG) & Orly (ORY)',
      public_transport: ['RATP Metro & RER suburban trains', 'City Bus Network', 'Vélib’ public bicycles'],
      taxi_info: 'Official Paris Taxis offer flat rates between CDG/Orly airports and central Paris banks',
    },
  },
}

function getCityFallback(destination: string) {
  const destLower = destination.toLowerCase().trim()
  for (const [key, data] of Object.entries(CURATED_CITY_INFO)) {
    if (destLower.includes(key)) {
      return { destination, ...data }
    }
  }

  return {
    destination,
    country: 'International Destination',
    overview: `${destination} is a captivating destination renowned for its rich local heritage, distinguished cultural landmarks, scenic topography, and warm local hospitality.`,
    history: `Boasting a fascinating historical tapestry spanning centuries, ${destination} has evolved into an exciting destination blending traditional charm with contemporary culture.`,
    attractions: [
      `${destination} Historic Old Town & Heritage Quarter`,
      `Central Grand Plaza & Architectural Monuments`,
      `National Arts & Culture Museum of ${destination}`,
      `Scenic Waterfront / Mountain Overlook`,
      `Vibrant Local Food & Artisan Market`,
      `Botanical Gardens & Royal Parks`,
    ],
    weather: {
      season: 'Seasonal & Pleasant',
      temperature: '16-24°C',
      rainfall: 'Moderate',
    },
    safety: {
      rating: 'Safe',
      tips: [
        'Keep emergency contact numbers and hotel address cards stored in your phone',
        'Stay attentive in busy crowded transportation hubs and market areas',
        'Use registered taxis or reputable rideshare applications for airport transfers',
      ],
    },
    etiquette: {
      dos: [
        'Greet service personnel politely in the local tongue before making inquiries',
        'Dress respectfully when entering places of religious or cultural importance',
        'Carry a small amount of local physical currency for neighborhood vendors',
      ],
      donts: [
        'Do not take photos of people or private religious ceremonies without permission',
        'Do not leave rubbish in public parks or sacred grounds',
        'Avoid loud phone conversations in quiet public transport carriages',
      ],
    },
    language: {
      official: 'Local Language',
      useful_phrases: [
        { phrase: 'Hello', translation: 'Hello' },
        { phrase: 'Thank you', translation: 'Thank you' },
        { phrase: 'Please', translation: 'Please' },
        { phrase: 'Where is...?', translation: 'Where is...?' },
        { phrase: 'How much does this cost?', translation: 'How much?' },
      ],
    },
    transportation: {
      airport: `${destination} International Airport`,
      public_transport: ['Metro / Tramway', 'Express Bus Network', 'City Commuter Rail'],
      taxi_info: 'Official metered taxis available outside passenger terminals and major plazas',
    },
  }
}

export async function POST(req: NextRequest) {
  try {
    const { destination, groupType, startDate, endDate } = await req.json()

    if (!destination) {
      return NextResponse.json(
        { error: 'Destination is required' },
        { status: 400 }
      )
    }

    const prompt = `You are a world-class travel curator and cultural specialist. Provide an accurate, comprehensive, and realistic travel guide for "${destination}" for a ${groupType || 'solo'} trip from ${startDate || 'upcoming dates'} to ${endDate || 'return'}.

CRITICAL REQUIREMENTS:
1. Provide REAL, EXISTING, ACCURATE landmarks, real official languages, real currency/transit info, real dishes, and genuine etiquette customs for "${destination}".
2. Do NOT invent fake or generic place names like "Historic City Center" or "Local Museum" — name REAL museums, shrines, palaces, and streets.
3. Respond in RAW, STRICT VALID JSON ONLY. No markdown backticks, no preamble.

Output JSON Format:
{
  "destination": "${destination}",
  "country": "Real Country Name",
  "overview": "2-3 vivid, accurate sentences describing ${destination}",
  "history": "2-3 concise sentences detailing historical foundation and heritage",
  "attractions": [
    "Real Specific Attraction 1",
    "Real Specific Attraction 2",
    "Real Specific Attraction 3",
    "Real Specific Attraction 4",
    "Real Specific Attraction 5",
    "Real Specific Attraction 6"
  ],
  "weather": {
    "season": "Current season name",
    "temperature": "Temperature range (e.g. 15-22°C)",
    "rainfall": "Low / Moderate / High"
  },
  "safety": {
    "rating": "Safe / Very Safe / Exercise Normal Precautions",
    "tips": [
      "Specific real safety advice 1",
      "Specific real safety advice 2",
      "Specific real safety advice 3"
    ]
  },
  "etiquette": {
    "dos": [
      "Specific authentic local cultural custom 1",
      "Specific authentic local cultural custom 2",
      "Specific authentic local cultural custom 3"
    ],
    "donts": [
      "Specific thing considered rude locally 1",
      "Specific thing considered rude locally 2",
      "Specific thing considered rude locally 3"
    ]
  },
  "language": {
    "official": "Official language name",
    "useful_phrases": [
      {"phrase": "Hello", "translation": "Real local translation"},
      {"phrase": "Thank you", "translation": "Real local translation"},
      {"phrase": "Please", "translation": "Real local translation"},
      {"phrase": "Where is...?", "translation": "Real local translation"},
      {"phrase": "How much?", "translation": "Real local translation"}
    ]
  },
  "transportation": {
    "airport": "Real airport names and codes",
    "public_transport": ["Real transit mode 1", "Real transit mode 2", "Real transit mode 3"],
    "taxi_info": "Real taxi / rideshare advice and pricing"
  }
}`

    const apiKey = process.env.GROQ_API_KEY
    if (apiKey && apiKey.length > 20) {
      for (const model of CANDIDATE_MODELS) {
        try {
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
                  content: 'You are an expert travel guide. Output raw valid JSON only with real, accurate geographic and cultural information.',
                },
                {
                  role: 'user',
                  content: prompt,
                },
              ],
              temperature: 0.5,
              max_tokens: 2500,
            }),
          })

          if (groqRes.ok) {
            const data = await groqRes.json()
            const content = data?.choices?.[0]?.message?.content || ''
            const cleanContent = content
              .replace(/```json\n?/gi, '')
              .replace(/```\n?/g, '')
              .trim()

            const jsonStart = cleanContent.indexOf('{')
            const jsonEnd = cleanContent.lastIndexOf('}')

            if (jsonStart !== -1 && jsonEnd !== -1) {
              const parsed = JSON.parse(cleanContent.slice(jsonStart, jsonEnd + 1))
              if (parsed.country && parsed.overview && Array.isArray(parsed.attractions)) {
                console.log(`✅ [About API] Generated real city guide using ${model}`)
                return NextResponse.json(parsed)
              }
            }
          }
        } catch (err: any) {
          console.warn(`[About API] Model ${model} failed:`, err?.message || err)
        }
      }
    }

    console.warn(`[About API] Using curated city guide fallback for ${destination}`)
    return NextResponse.json(getCityFallback(destination))

  } catch (error: any) {
    console.error('Error in city about API:', error)
    return NextResponse.json(
      { error: 'Failed to generate city info', details: error?.message || 'Unknown error' },
      { status: 500 }
    )
  }
}
