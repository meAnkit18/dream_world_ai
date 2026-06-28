import { timelineRepository } from '../repositories'
import type { TimelineEvent } from '../../../shared/types'
import { v4 as uuid } from 'uuid'

export class TimelineEngine {
  async addEvent(worldId: string, title: string, description: string): Promise<TimelineEvent> {
    const event: TimelineEvent = {
      id: uuid(),
      title,
      description,
      timestamp: new Date().toISOString(),
    }
    return timelineRepository.create(worldId, event)
  }

  async getTimeline(worldId: string): Promise<TimelineEvent[]> {
    return timelineRepository.load(worldId)
  }
}

export const timelineEngine = new TimelineEngine()
