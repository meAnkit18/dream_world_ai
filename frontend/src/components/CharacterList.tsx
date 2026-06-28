import { useWorldStore } from '../stores/worldStore'

export default function CharacterList() {
  const { characters } = useWorldStore()

  return (
    <div className="p-4 border-b border-gray-700">
      <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Characters</h3>
      <div className="space-y-2">
        {characters.map((char) => (
          <div key={char.id} className="bg-gray-800 rounded p-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">{char.name}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-300">
                {char.emotion}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">{char.personality}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
