import type { WorldPlan, PlannedCharacter } from '@shared/types'
import InlineEdit from './InlineEdit'

interface Props {
  plan: WorldPlan
  loading: boolean
  onConfirm: () => void
  onUpdatePlan: (updates: Partial<WorldPlan>) => void
  onEdit: () => void
}

function EditableCharField({ char, index, field, label, onUpdate }: {
  char: PlannedCharacter
  index: number
  field: keyof PlannedCharacter
  label: string
  onUpdate: (index: number, field: keyof PlannedCharacter, value: string) => void
}) {
  const value = String(char[field] ?? '')
  return (
    <p className="text-sm text-gray-300">
      <span className="text-gray-400">{label}: </span>
      <InlineEdit
        value={value}
        onSave={(v) => onUpdate(index, field, v)}
        placeholder={`Enter ${label.toLowerCase()}...`}
      />
    </p>
  )
}

function EditableArrayField({ items, label, onAdd, onRemove, onEdit }: {
  items: string[]
  label: string
  onAdd: () => void
  onRemove: (i: number) => void
  onEdit: (i: number, value: string) => void
}) {
  return (
    <div>
      <span className="text-gray-400">{label}: </span>
      <div className="flex flex-wrap gap-1.5 mt-1">
        {items.map((item, i) => (
          <span key={i} className="group inline-flex items-center gap-1 px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
            <InlineEdit
              value={item}
              onSave={(v) => onEdit(i, v)}
              inputClassName="w-20 text-xs"
              placeholder="item..."
            />
            <button
              className="text-gray-500 hover:text-red-400 transition-colors shrink-0"
              onClick={() => onRemove(i)}
              title="Remove"
            >
              ×
            </button>
          </span>
        ))}
        <button
          className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-400 hover:text-white hover:bg-gray-600 transition-colors"
          onClick={onAdd}
        >
          + Add
        </button>
      </div>
    </div>
  )
}

export default function WorldPlanPreview({ plan, loading, onConfirm, onUpdatePlan, onEdit }: Props) {
  function handleCharUpdate(index: number, field: keyof PlannedCharacter, value: string) {
    const updated = [...plan.characters]
    const numFields = new Set<keyof PlannedCharacter>(['age', 'energy'])
    const parsed: any = numFields.has(field) ? Number(value) : value
    ;(updated as any)[index][field] = parsed
    onUpdatePlan({ characters: updated })
  }

  function handleCharArrayUpdate(index: number, field: 'likes' | 'dislikes', arr: string[]) {
    const updated = [...plan.characters]
    updated[index] = { ...updated[index], [field]: arr }
    onUpdatePlan({ characters: updated })
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-center">
        <InlineEdit
          value={plan.title}
          onSave={(v) => onUpdatePlan({ title: v })}
          className="text-2xl font-bold"
          placeholder="World title..."
        />
      </h2>
      <p className="text-sm text-gray-400 text-center">
        Plan ID: <code className="text-indigo-400">{plan.id}</code>
      </p>

      <div className="bg-gray-800 rounded-lg p-5 space-y-3 border border-gray-700">
        <h3 className="text-lg font-semibold text-indigo-400">World Overview</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-400">Title:</span>
            <p className="text-white">
              <InlineEdit value={plan.title} onSave={(v) => onUpdatePlan({ title: v })} placeholder="World title..." />
            </p>
          </div>
          <div>
            <span className="text-gray-400">Location:</span>
            <p className="text-white">
              <InlineEdit value={plan.location} onSave={(v) => onUpdatePlan({ location: v })} placeholder="Location..." />
            </p>
          </div>
          <div>
            <span className="text-gray-400">Weather:</span>
            <p className="text-white">
              <InlineEdit value={plan.weather} onSave={(v) => onUpdatePlan({ weather: v })} placeholder="Weather..." />
            </p>
          </div>
          <div>
            <span className="text-gray-400">Time:</span>
            <p className="text-white">
              <InlineEdit value={plan.time} onSave={(v) => onUpdatePlan({ time: v })} placeholder="Time..." />
            </p>
          </div>
          <div className="col-span-2">
            <span className="text-gray-400">Scene:</span>
            <p className="text-white">
              <InlineEdit value={plan.scene} onSave={(v) => onUpdatePlan({ scene: v })} multiline placeholder="Scene description..." />
            </p>
          </div>
          <div className="col-span-2">
            <span className="text-gray-400">Environment:</span>
            <p className="text-white">
              <InlineEdit value={plan.environment} onSave={(v) => onUpdatePlan({ environment: v })} placeholder="Environment..." />
            </p>
          </div>
          <div className="col-span-2">
            <EditableArrayField
              items={plan.objects}
              label="Objects"
              onAdd={() => onUpdatePlan({ objects: [...plan.objects, ''] })}
              onRemove={(i) => onUpdatePlan({ objects: plan.objects.filter((_, j) => j !== i) })}
              onEdit={(i, v) => {
                const updated = [...plan.objects]
                updated[i] = v
                onUpdatePlan({ objects: updated })
              }}
            />
          </div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-5 space-y-3 border border-gray-700">
        <h3 className="text-lg font-semibold text-indigo-400">Characters ({plan.characters.length})</h3>
        {plan.characters.map((c, i) => (
          <div key={i} className="bg-gray-750 rounded p-3 border border-gray-700">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-medium text-white">
                <InlineEdit value={c.name} onSave={(v) => handleCharUpdate(i, 'name', v)} placeholder="Name..." />
              </h4>
              <span className="text-xs text-gray-400">
                <InlineEdit value={String(c.age)} onSave={(v) => handleCharUpdate(i, 'age', v)} placeholder="Age..." />
                {' '}yrs ·{' '}
                <InlineEdit value={c.gender} onSave={(v) => handleCharUpdate(i, 'gender', v)} placeholder="Gender..." />
              </span>
            </div>
            <EditableCharField char={c} index={i} field="personality" label="Personality" onUpdate={handleCharUpdate} />
            <EditableCharField char={c} index={i} field="speakingStyle" label="Speaking" onUpdate={handleCharUpdate} />
            <EditableCharField char={c} index={i} field="goal" label="Goal" onUpdate={handleCharUpdate} />
            <EditableCharField char={c} index={i} field="secrets" label="Secrets" onUpdate={handleCharUpdate} />
            <EditableCharField char={c} index={i} field="appearance" label="Appearance" onUpdate={handleCharUpdate} />
            <EditableCharField char={c} index={i} field="emotion" label="Emotion" onUpdate={handleCharUpdate} />
            <EditableCharField char={c} index={i} field="energy" label="Energy" onUpdate={handleCharUpdate} />
            <EditableArrayField
              items={c.likes}
              label="Likes"
              onAdd={() => handleCharArrayUpdate(i, 'likes', [...c.likes, ''])}
              onRemove={(j) => handleCharArrayUpdate(i, 'likes', c.likes.filter((_, k) => k !== j))}
              onEdit={(j, v) => {
                const updated = [...c.likes]
                updated[j] = v
                handleCharArrayUpdate(i, 'likes', updated)
              }}
            />
            <EditableArrayField
              items={c.dislikes}
              label="Dislikes"
              onAdd={() => handleCharArrayUpdate(i, 'dislikes', [...c.dislikes, ''])}
              onRemove={(j) => handleCharArrayUpdate(i, 'dislikes', c.dislikes.filter((_, k) => k !== j))}
              onEdit={(j, v) => {
                const updated = [...c.dislikes]
                updated[j] = v
                handleCharArrayUpdate(i, 'dislikes', updated)
              }}
            />
          </div>
        ))}
      </div>

      <div className="flex gap-3 justify-center">
        <button
          className="px-6 py-2.5 bg-gray-700 rounded-lg font-medium hover:bg-gray-600 transition-colors"
          onClick={onEdit}
          disabled={loading}
        >
          Re-generate from Scenario
        </button>
        <button
          className="px-6 py-2.5 bg-indigo-600 rounded-lg font-semibold hover:bg-indigo-500 disabled:opacity-50 transition-colors"
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? 'Creating World...' : 'Proceed'}
        </button>
      </div>
    </div>
  )
}
