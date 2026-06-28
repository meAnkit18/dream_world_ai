import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorldStore } from '../stores/worldStore'
import SettingsModal from '../components/SettingsModal'
import WorldPlanPreview from '../components/WorldPlanPreview'
import type { WorldPlan, World } from '@shared/types'

export default function HomePage() {
  const [scenario, setScenario] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [plan, setPlan] = useState<WorldPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [planLoading, setPlanLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recentWorlds, setRecentWorlds] = useState<World[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const navigate = useNavigate()
  const { setWorld, setLoading: setStoreLoading, reset } = useWorldStore()

  useEffect(() => {
    fetchRecentWorlds()
  }, [])

  async function fetchRecentWorlds() {
    try {
      const res = await fetch('/api/worlds')
      if (res.ok) {
        const worlds: World[] = await res.json()
        setRecentWorlds(worlds)
      }
    } catch {
      // silently fail
    }
  }

  async function handleGeneratePlan() {
    if (!scenario.trim()) return
    setPlanLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario }),
      })
      if (!res.ok) throw new Error('Failed to generate plan')
      const data: WorldPlan = await res.json()
      setPlan(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setPlanLoading(false)
    }
  }

  async function handleConfirm() {
    if (!plan) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/plans/${plan.id}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      if (!res.ok) throw new Error('Failed to create world')
      const world = await res.json()
      setWorld(world)
      setStoreLoading(false)
      navigate(`/world/${world.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function handleEdit() {
    setPlan(null)
    setError(null)
  }

  async function handleUpdatePlan(updates: Partial<WorldPlan>) {
    if (!plan) return
    setPlan({ ...plan, ...updates })
    try {
      await fetch(`/api/plans/${plan.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
    } catch {
      // silently fail save, local state is already updated
    }
  }

  function handleNewSession() {
    reset()
    setScenario('')
    setPlan(null)
    setError(null)
  }

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-72' : 'w-0'} transition-all duration-200 flex-shrink-0 bg-gray-950 border-r border-gray-800 flex flex-col`}>
        <div className={`${sidebarOpen ? '' : 'hidden'} flex flex-col h-full`}>
          <div className="p-4 border-b border-gray-800">
            <h1 className="text-xl font-bold">DreamWorld AI</h1>
          </div>

          <button
            className="mx-3 mt-3 mb-2 px-4 py-3 border border-gray-700 rounded-lg text-left text-gray-300 hover:bg-gray-800 transition-colors flex items-center gap-2"
            onClick={handleNewSession}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Session
          </button>

          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
            {recentWorlds.map((w) => (
              <button
                key={w.id}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-800 transition-colors group"
                onClick={() => {
                  reset()
                  navigate(`/world/${w.id}`)
                }}
              >
                <div className="font-medium text-sm truncate">{w.title || 'Untitled World'}</div>
                <div className="text-xs text-gray-500 truncate">
                  {[w.location, w.weather, w.time].filter(Boolean).join(' · ') || 'No details'}
                </div>
              </button>
            ))}
          </div>

          <div className="p-3 border-t border-gray-800">
            <button
              className="w-full px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors text-left"
              onClick={() => setSettingsOpen(true)}
            >
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar toggle */}
      <button
        className="absolute top-3 left-3 z-10 p-2 rounded-lg hover:bg-gray-800 transition-colors"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{ left: sidebarOpen ? '18rem' : '0.75rem' }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'} />
        </svg>
      </button>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 overflow-y-auto">
        {!plan ? (
          <>
            <h1 className="text-4xl font-bold mb-2">DreamWorld AI</h1>
            <p className="text-gray-400 mb-8 text-center max-w-md">
              Describe any scenario and step into a living world.
            </p>

            <div className="w-full max-w-lg">
              <textarea
                className="w-full p-4 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 resize-none"
                rows={4}
                placeholder="e.g. Four college friends are spending the weekend at Goa Beach..."
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
              />
              {error && (
                <p className="mt-3 text-sm text-red-400">{error}</p>
              )}
              <button
                className="mt-4 px-8 py-3 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-500 disabled:opacity-50 transition-colors"
                onClick={handleGeneratePlan}
                disabled={planLoading || !scenario.trim()}
              >
                {planLoading ? 'Generating Plan...' : 'Create New World'}
              </button>
            </div>
          </>
        ) : (
          <>
            {error && (
              <p className="mb-4 text-sm text-red-400">{error}</p>
            )}
            <WorldPlanPreview
              plan={plan}
              loading={loading}
              onConfirm={handleConfirm}
              onEdit={handleEdit}
              onUpdatePlan={handleUpdatePlan}
            />
          </>
        )}
      </div>
    </div>
  )
}
