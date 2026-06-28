import type { World, Character, Scene } from '../../../shared/types'

const MAX_SUMMARY_LENGTH = 600

export class PromptBuilder {
  build(world: World, characters: Character[], scene: Scene, sceneSummary?: string): string {
    const parts: string[] = [
      'realistic photography, cinematic, multiple characters interacting in one scene, natural skin texture, detailed facial expressions, sharp focus on people',
    ]

    if (characters.length > 0) {
      const charDesc = characters.map((c) =>
        `${c.name}: ${c.appearance}, currently showing ${c.emotion} expression`
      ).join('. ')
      parts.push(`group of ${characters.length} characters: ${charDesc}`)
    }

    parts.push(`setting: ${world.location}, ${world.weather}, ${world.time}`)

    if (world.environment) parts.push(`environment: ${world.environment}`)

    parts.push(`lighting: ${scene.lighting || 'natural'}, camera angle: ${scene.camera || 'medium shot focusing on characters'}`)

    if (sceneSummary) {
      const truncated = sceneSummary.length > MAX_SUMMARY_LENGTH
        ? '...' + sceneSummary.slice(-MAX_SUMMARY_LENGTH)
        : sceneSummary
      parts.push(`current action: ${truncated}`)
    }

    return parts.join('. ')
  }

  updateSummary(previousSummary: string | undefined, latestAction: string): string {
    const newEntry = latestAction
    if (!previousSummary) return newEntry
    const combined = `${previousSummary} | ${newEntry}`
    if (combined.length > 800) {
      return '...' + combined.slice(-800)
    }
    return combined
  }
}

export const promptBuilder = new PromptBuilder()
