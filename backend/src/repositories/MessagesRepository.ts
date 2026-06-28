import { BaseRepository } from './BaseRepository'
import type { Message } from '../../../shared/types'

class MessagesRepository extends BaseRepository<Message> {
  protected dir = 'messages'
  protected fileName = 'messages.json'
}

export const messagesRepository = new MessagesRepository()
