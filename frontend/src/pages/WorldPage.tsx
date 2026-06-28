import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { io, Socket } from 'socket.io-client'
import { useWorldStore } from '../stores/worldStore'
import SceneView from '../components/SceneView'
import CharacterList from '../components/CharacterList'
import ChatBox from '../components/ChatBox'
import Timeline from '../components/Timeline'
import SettingsModal from '../components/SettingsModal'
import type { World } from '@shared/types'

let socket: Socket | null = null

export default function WorldPage() {
  const { worldId } = useParams<{ worldId: string }>()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { world, setWorld, setCharacters, setMessages, setScene, setTimeline, setRelationships } = useWorldStore()

  useEffect(() => {
    if (!worldId) return

    async function loadWorld() {
      const res = await fetch(`/api/worlds/${worldId}/scene`)
      const data = await res.json()
      if (data.world) setWorld(data.world)
      if (data.characters) setCharacters(data.characters)
      if (data.messages) setMessages(data.messages)
      if (data.scene) setScene(data.scene)
      if (data.timeline) setTimeline(data.timeline)
      if (data.relationships) setRelationships(data.relationships)
    }

    loadWorld()

    socket = io()
    socket.emit('join_world', worldId)

    socket.on('world_created', (w: World) => setWorld(w))
    socket.on('image_updated', ({ image }: { image: string }) => {
      const current = useWorldStore.getState().scene
      setScene({
        ...(current || { sceneDescription: '', camera: '', lighting: '', lastGenerated: '' }),
        image,
        lastGenerated: new Date().toISOString(),
      })
    })

    return () => {
      socket?.disconnect()
    }
  }, [worldId])

  if (!world) return <div className="p-8 text-center">Loading world...</div>

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 h-screen bg-gray-900">
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <div className="lg:col-span-3 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700 bg-gray-900 shrink-0">
          <h2 className="font-semibold">{world.title}</h2>
          <button
            className="px-3 py-1.5 text-sm bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700"
            onClick={() => setSettingsOpen(true)}
          >
            Settings
          </button>
        </div>
        <div className="flex-1 flex flex-col min-h-0">
          <SceneView />
          <div className="border-t border-gray-700 overflow-y-auto shrink-0 max-h-64">
            <CharacterList />
            <Timeline />
          </div>
        </div>
      </div>
      <div className="border-l border-gray-700 bg-gray-900 h-full flex flex-col min-h-0">
        <ChatBox worldId={worldId!} />
      </div>
    </div>
  )
}
