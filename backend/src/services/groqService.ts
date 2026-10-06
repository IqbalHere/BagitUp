import Groq from 'groq-sdk'

// Initialize Groq client
const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null

// Debug logging
if (groq) {
  console.log('✅ Groq SDK initialized with API key:', process.env.GROQ_API_KEY?.substring(0, 20) + '...')
} else {
  console.log('❌ Groq SDK NOT initialized - GROQ_API_KEY is missing!')
  console.log('Available env vars:', Object.keys(process.env).filter(k => k.includes('GROQ')))
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export class GroqService {
  /**
   * Call Groq API with a prompt
   */
  public static async chat(
    messages: ChatMessage[],
    options: {
      model?: string
      temperature?: number
      maxTokens?: number
    } = {}
  ): Promise<string> {
    if (!groq) {
      throw new Error('Groq API is not configured. Please set GROQ_API_KEY environment variable.')
    }

    const candidateModels = [
      options.model || 'qwen/qwen3.8-27b',
      'openai/gpt-oss-120b',
      'openai/gpt-oss-20b',
      'allam-2-7b',
      'llama-3.1-8b-instant',
    ]

    const temperature = options.temperature ?? 0.7
    const maxTokens = options.maxTokens ?? 2048

    let lastError: any = null

    for (const model of candidateModels) {
      try {
        console.log(`🤖 Calling Groq AI (${model})...`)
        const completion = await groq.chat.completions.create({
          messages,
          model,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: 'json_object' },
        })

        const response = completion.choices[0]?.message?.content || ''
        console.log(`✅ Groq AI response received using ${model}`)
        return response
      } catch (error: any) {
        lastError = error
        console.warn(`⚠️ Groq model ${model} failed: ${error.message}, trying next...`)
      }
    }

    console.error('❌ All Groq models failed:', lastError?.message)
    throw new Error(`Groq API failed: ${lastError?.message || 'Unknown error'}`)
  }

  /**
   * Generate travel recommendations using Groq
   */
  public static async generateRecommendations(prompt: string): Promise<string> {
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: 'You are a helpful travel packing assistant with expertise in travel gear and equipment. Always respond with valid JSON only, no markdown formatting.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ]

    return await this.chat(messages, {
      model: 'llama-3.1-8b-instant', // Fast and reliable
      temperature: 0.7,
      maxTokens: 2048,
    })
  }

  /**
   * Check if Groq is available
   */
  public static isAvailable(): boolean {
    return !!groq
  }

  /**
   * List available models
   */
  public static getAvailableModels(): string[] {
    return [
      'llama-3.3-70b-versatile',     // Recommended: Fast and powerful
      'llama-3.1-8b-instant',        // Fastest
      'mixtral-8x7b-32768',          // Large context
      'gemma2-9b-it',                // Good for chat
    ]
  }
}
