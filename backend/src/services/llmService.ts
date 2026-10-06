/**
 * LLM Provider Abstraction
 * Primary: Groq (llama-3.3-70b-versatile)
 * Fallback: Google Gemini (gemini-1.5-flash) — set LLM_PROVIDER=gemini or auto-fallback on 429/5xx
 */

import Groq from 'groq-sdk'

/* ── Lazy singletons ──────────────────────────────────────────── */
let groqClient: Groq | null = null
let geminiClient: any | null = null  // GoogleGenerativeAI instance

function getGroq(): Groq | null {
  if (!groqClient && process.env.GROQ_API_KEY) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY })
  }
  return groqClient
}

async function getGemini(): Promise<any | null> {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai')
      geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    } catch {
      // Module not available
    }
  }
  return geminiClient
}

/* ── Types ────────────────────────────────────────────────────── */
export interface LLMMessage {
  role:    'system' | 'user' | 'assistant'
  content: string
}

export interface LLMOptions {
  model?:       string
  temperature?: number
  maxTokens?:   number
  jsonMode?:    boolean
}

/* ── Groq call ────────────────────────────────────────────────── */
async function callGroq(messages: LLMMessage[], opts: LLMOptions): Promise<string> {
  const client = getGroq()
  if (!client) throw new Error('GROQ_API_KEY not configured')

  const candidateModels = [
    opts.model ?? 'qwen/qwen3.8-27b',
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'allam-2-7b',
    'llama-3.1-8b-instant',
  ]

  let lastError: any = null
  for (const model of candidateModels) {
    try {
      const completion = await client.chat.completions.create({
        model,
        messages,
        temperature: opts.temperature ?? 0.7,
        max_tokens:  opts.maxTokens  ?? 2048,
        ...(opts.jsonMode ? { response_format: { type: 'json_object' } } : {}),
      })
      return completion.choices[0]?.message?.content ?? ''
    } catch (err: any) {
      lastError = err
    }
  }

  throw new Error(`Groq call failed across models: ${lastError?.message || 'Unknown error'}`)
}

/* ── Gemini call ──────────────────────────────────────────────── */
async function callGemini(messages: LLMMessage[], opts: LLMOptions): Promise<string> {
  const ai = await getGemini()
  if (!ai) throw new Error('GEMINI_API_KEY not configured')

  const model = ai.getGenerativeModel({
    model: opts.model ?? 'gemini-1.5-flash',
    generationConfig: {
      temperature:     opts.temperature ?? 0.7,
      maxOutputTokens: opts.maxTokens   ?? 2048,
      ...(opts.jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  })

  // Convert messages to Gemini format
  const systemMsg = messages.find(m => m.role === 'system')?.content ?? ''
  const userMsgs  = messages.filter(m => m.role !== 'system')

  const prompt = userMsgs.map(m => m.content).join('\n\n')
  const fullPrompt = systemMsg ? `${systemMsg}\n\n${prompt}` : prompt

  const result = await model.generateContent(fullPrompt)
  return result.response.text()
}

/* ── Unified chat — with auto-fallback ────────────────────────── */
const RETRYABLE = [429, 500, 502, 503, 504]

export async function llmChat(messages: LLMMessage[], opts: LLMOptions = {}): Promise<string> {
  const provider = (process.env.LLM_PROVIDER ?? 'groq').toLowerCase()

  /* Explicit Gemini-first mode */
  if (provider === 'gemini') {
    return callGemini(messages, opts)
  }

  /* Groq-first with Gemini fallback */
  try {
    return await callGroq(messages, opts)
  } catch (err: any) {
    const status = err?.status ?? err?.statusCode ?? 0
    const isRetryable = RETRYABLE.includes(status) || err?.message?.includes('429')

    if (isRetryable && process.env.GEMINI_API_KEY) {
      try {
        return await callGemini(messages, opts)
      } catch (geminiErr: any) {
        throw new Error(`Both Groq and Gemini failed. Groq: ${err.message}. Gemini: ${geminiErr.message}`)
      }
    }
    throw err
  }
}

/** Parse JSON from LLM output, stripping markdown code fences if present */
export function parseLLMJson<T = unknown>(raw: string): T {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/,      '')
    .replace(/```\s*$/,      '')
    .trim()
  return JSON.parse(cleaned) as T
}

/** Check which providers are available */
export function llmStatus(): { groq: boolean; gemini: boolean } {
  return {
    groq:   !!process.env.GROQ_API_KEY,
    gemini: !!process.env.GEMINI_API_KEY,
  }
}
