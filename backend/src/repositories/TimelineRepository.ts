import { BaseRepository } from './BaseRepository'
import type { TimelineEvent } from '../../../shared/types'

class TimelineRepository extends BaseRepository<TimelineEvent> {
  protected dir = 'timelines'
  protected fileName = 'timeline.json'
}

export const timelineRepository = new TimelineRepository()
