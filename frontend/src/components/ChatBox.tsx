import { useState, useRef, useEffect } from 'react'
import { useWorldStore } from '../stores/worldStore'

interface ChatBoxProps {
  worldId: string
}

export default function ChatBox({ worldId }: ChatBoxProps) {
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const { messages, addMessage, setScene } = useWorldStore()
  const bottomRef = useRef<HTMLDivElement>(null)
  const sendingRef = useRef(false)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' })
  }, [messages.length])

  async function handleSend() {
    if (!input.trim() || sendingRef.current) return
    const text = input
    setInput('')
    setSending(true)
    sendingRef.current = true

    try {
      const res = await fetch(`/api/chat/${worldId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      if (!res.ok) throw new Error('Failed to send')
      const data = await res.json()
      const msgs = useWorldStore.getState().messages
      for (const msg of data.messages) {
        const exists = msgs.some((m) => m.id === msg.id)
        if (!exists) addMessage(msg)
      }
      if (data.newImage) {
        const currentScene = useWorldStore.getState().scene
        setScene({
          ...(currentScene || { sceneDescription: '', camera: '', lighting: '', lastGenerated: '' }),
          image: data.newImage,
          lastGenerated: new Date().toISOString(),
        })
      }
    } catch {
      addMessage({
        id: crypto.randomUUID(),
        sender: 'System',
        message: 'Failed to send message. Make sure the server is running.',
        timestamp: new Date().toISOString(),
        type: 'system',
      })
    } finally {
      setSending(false)
      sendingRef.current = false
    }
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                msg.type === 'user'
                  ? 'bg-indigo-600 text-white'
                  : msg.type === 'system'
                  ? 'bg-gray-700 text-gray-300 italic'
                  : 'bg-gray-800 text-gray-200'
              }`}
            >
              <p className="text-xs font-semibold mb-0.5 opacity-70">{msg.sender}</p>
              <p>{msg.message}</p>
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-gray-800 rounded-lg px-3 py-2 text-sm text-gray-400 italic">
              Characters are thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="p-3 border-t border-gray-700">
        <div className="flex gap-2">
          <input
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={sending}
          />
          <button
            className="px-4 py-2 bg-indigo-600 rounded-lg text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
            onClick={handleSend}
            disabled={sending || !input.trim()}
          >
            {sending ? '...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
