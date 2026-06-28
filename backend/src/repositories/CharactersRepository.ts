import { BaseRepository } from './BaseRepository'
import type { Character } from '../../../shared/types'

class CharactersRepository extends BaseRepository<Character> {
  protected dir = 'characters'
  protected fileName = 'characters.json'
}

export const charactersRepository = new CharactersRepository()
