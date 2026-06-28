import { create } from 'zustand'
import type { World, Character, Message, TimelineEvent, Scene, Relationships } from '@shared/types'

interface WorldStore {
  world: World | null
  characters: Character[]
  messages: Message[]
  timeline: TimelineEvent[]
  scene: Scene | null
  relationships: Relationships
  loading: boolean
  error: string | null
  setWorld: (world: World) => void
  setCharacters: (characters: Character[]) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  setTimeline: (timeline: TimelineEvent[]) => void
  setScene: (scene: Scene | null) => void
  setRelationships: (relationships: Relationships) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

const initialState = {
  world: null,
  characters: [],
  messages: [],
  timeline: [],
  scene: null,
  relationships: {},
  loading: false,
  error: null,
}

export const useWorldStore = create<WorldStore>((set) => ({
  ...initialState,
  setWorld: (world) => set({ world }),
  setCharacters: (characters) => set({ characters }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setTimeline: (timeline) => set({ timeline }),
  setScene: (scene) => set({ scene }),
  setRelationships: (relationships) => set({ relationships }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}))
