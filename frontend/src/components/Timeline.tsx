import { useWorldStore } from '../stores/worldStore'

export default function Timeline() {
  const { timeline } = useWorldStore()

  return (
    <div className="p-4 border-b border-gray-700">
      <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Timeline</h3>
      <div className="space-y-2">
        {timeline.length === 0 && (
          <p className="text-xs text-gray-500">No events yet</p>
        )}
        {timeline.map((event) => (
          <div key={event.id} className="border-l-2 border-indigo-500 pl-3">
            <p className="text-sm font-medium">{event.title}</p>
            <p className="text-xs text-gray-400">{event.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
