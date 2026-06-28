export interface World {
  id: string
  title: string
  location: string
  weather: string
  time: string
  scene: string
  objects: string[]
  activeCharacters: string[]
  currentImage: string
  environment: string
  music: string
  cameraAngle: string
  lighting: string
  createdAt: string
}

export interface Character {
  id: string
  name: string
  age: number
  gender: string
  appearance: string
  personality: string
  speakingStyle: string
  emotion: string
  goal: string
  secrets: string
  likes: string[]
  dislikes: string[]
  inventory: string[]
  location: string
  status: string
  energy: number
  memorySummary: string
  relationships: Record<string, RelationshipScores>
}

export interface RelationshipScores {
  friendship: number
  trust: number
  respect: number
  fear: number
  love: number
  jealousy: number
  anger: number
}

export interface Message {
  id: string
  sender: string
  message: string
  timestamp: string
  type: 'user' | 'character' | 'system'
}

export interface TimelineEvent {
  id: string
  title: string
  description: string
  timestamp: string
}

export interface Scene {
  sceneDescription: string
  camera: string
  lighting: string
  image: string
  lastGenerated: string
  sceneSummary?: string
}

export interface CharacterMemory {
  summary: string
  recent: string[]
}

export interface Memories {
  [characterId: string]: CharacterMemory
}

export interface Relationships {
  [characterId: string]: Record<string, RelationshipScores>
}

export interface AppSettings {
  llmApiKey: string
  imageApiUrl: string
}

export interface WorldData {
  world: World
  characters: Character[]
  messages: Message[]
  timeline: TimelineEvent[]
  relationships: Relationships
  scene: Scene
  memories: Memories
}

export interface PlannedCharacter {
  name: string
  age: number
  gender: string
  appearance: string
  personality: string
  speakingStyle: string
  goal: string
  secrets: string
  likes: string[]
  dislikes: string[]
  emotion: string
  energy: number
}

export interface WorldPlan {
  id: string
  scenario: string
  title: string
  location: string
  weather: string
  time: string
  scene: string
  objects: string[]
  environment: string
  characters: PlannedCharacter[]
  createdAt: string
}
