import { settingsRepository } from '../repositories'

const ZEN_BASE = 'https://opencode.ai/zen/v1/chat/completions'

const ALL_MODELS = [
  'mimo-v2.5-free',
  'deepseek-v4-flash-free',
  'nemotron-3-ultra-free',
  'big-pickle',
]

interface LlmMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export class LlmService {
  async chat(systemPrompt: string, messages: LlmMessage[]): Promise<string | null> {
    const settings = await settingsRepository.load()
    const apiKey = settings.llmApiKey
    if (!apiKey) {
      console.error('LLM: no API key configured')
      return null
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      for (const model of ALL_MODELS) {
        try {
          const controller = new AbortController()
          const timeout = setTimeout(() => controller.abort(), 60000)
          const response = await fetch(ZEN_BASE, {
            method: 'POST',
            headers,
            signal: controller.signal,
            body: JSON.stringify({
              model,
              messages: [{ role: 'system', content: systemPrompt }, ...messages],
              temperature: 0.7,
              max_tokens: 2048,
            }),
          })
          clearTimeout(timeout)

          if (!response.ok) {
            const body = await response.text()
            console.error(`LLM ${model} error ${response.status}: ${body.slice(0, 200)}`)
            continue
          }

          const data = await response.json()
          const content = data.choices?.[0]?.message?.content
          if (content) {
            console.log(`LLM ${model} OK (${content.length} chars)`)
            return content
          }
          console.warn(`LLM ${model} returned empty content`)
        } catch (err) {
          console.error(`LLM ${model} fetch error:`, err)
          continue
        }
      }
    }
    console.error('LLM: all models exhausted')
    return null
  }

  async generateJson<T>(systemPrompt: string, userMessage: string): Promise<T | null> {
    const raw = await this.chat(
      `${systemPrompt}\n\nOutput ONLY valid JSON. Wrap the JSON in \`\`\`json ... \`\`\` code blocks.`,
      [{ role: 'user', content: userMessage }],
    )
    if (!raw) return null

    let parsed = this.extractJson(raw)
    if (parsed) return parsed as T

    const fixAttempt = await this.chat(
      'The previous response was not valid JSON. Fix it and output ONLY valid JSON wrapped in ```json ``` blocks. No explanation.',
      [{ role: 'user', content: raw }],
    )
    if (fixAttempt) {
      parsed = this.extractJson(fixAttempt)
      if (parsed) return parsed as T
    }

    return null
  }

  private extractJson(raw: string): unknown | null {
    const trimmed = raw.trim()
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/)
    const target = match ? match[1].trim() : trimmed

    try {
      return JSON.parse(target)
    } catch {
      try {
        return JSON.parse(target.replace(/,\s*([\]}])/g, '$1'))
      } catch {
        return null
      }
    }
  }
}

export const llmService = new LlmService()
