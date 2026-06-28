import { useState, useEffect } from 'react'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [llmApiKey, setLlmApiKey] = useState('')
  const [imageApiUrl, setImageApiUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!open) return
    setMessage('')
    fetch('/api/settings')
      .then((r) => r.json())
      .then((s) => {
        setLlmApiKey(s.llmApiKey || '')
        setImageApiUrl(s.imageApiUrl || '')
      })
      .catch(() => {})
  }, [open])

  async function handleSave() {
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ llmApiKey, imageApiUrl }),
      })
      if (!res.ok) throw new Error('Failed to save')
      setMessage('Settings saved')
      setTimeout(onClose, 1000)
    } catch {
      setMessage('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-bold mb-4">Settings</h2>

        <label className="block text-sm text-gray-400 mb-1">LLM API Key</label>
        <input
          className="w-full mb-4 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-indigo-500"
          type="password"
          value={llmApiKey}
          onChange={(e) => setLlmApiKey(e.target.value)}
          placeholder="sk-..."
        />

        <label className="block text-sm text-gray-400 mb-1">Image API URL</label>
        <input
          className="w-full mb-4 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm focus:outline-none focus:border-indigo-500"
          value={imageApiUrl}
          onChange={(e) => setImageApiUrl(e.target.value)}
          placeholder="https://your-ngrok-url/generate"
        />

        {message && (
          <p className={`text-sm mb-3 ${message === 'Settings saved' ? 'text-green-400' : 'text-red-400'}`}>
            {message}
          </p>
        )}

        <div className="flex gap-2 justify-end">
          <button className="px-4 py-2 text-sm rounded-lg bg-gray-700 hover:bg-gray-600" onClick={onClose}>
            Cancel
          </button>
          <button
            className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
