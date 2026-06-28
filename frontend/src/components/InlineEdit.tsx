import { useState, useRef, useEffect } from 'react'

interface Props {
  value: string
  onSave: (value: string) => void
  multiline?: boolean
  className?: string
  inputClassName?: string
  placeholder?: string
}

export default function InlineEdit({ value, onSave, multiline, className, inputClassName, placeholder }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  function handleStart() {
    setDraft(value)
    setEditing(true)
  }

  function handleSave() {
    setEditing(false)
    if (draft.trim() !== value) {
      onSave(draft.trim())
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!multiline && e.key === 'Enter') {
      handleSave()
    }
    if (e.key === 'Escape') {
      setEditing(false)
      setDraft(value)
    }
  }

  if (editing) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          className={`w-full bg-gray-700 border border-indigo-500 rounded px-2 py-1 text-white text-sm resize-none focus:outline-none ${inputClassName || ''}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          rows={3}
          placeholder={placeholder}
        />
      )
    }
    return (
      <input
        ref={inputRef as React.RefObject<HTMLInputElement>}
        className={`w-full bg-gray-700 border border-indigo-500 rounded px-2 py-1 text-white text-sm focus:outline-none ${inputClassName || ''}`}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
      />
    )
  }

  return (
    <span
      className={`cursor-pointer group inline-flex items-center gap-1 ${className || ''}`}
      onClick={handleStart}
      title="Click to edit"
    >
      <span>{value || placeholder || <span className="text-gray-500 italic">Click to add...</span>}</span>
      <svg className="w-3.5 h-3.5 text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
      </svg>
    </span>
  )
}
