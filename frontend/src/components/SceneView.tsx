import { useWorldStore } from '../stores/worldStore'

export default function SceneView() {
  const { scene, world } = useWorldStore()

  return (
    <div className="relative flex-1 bg-gray-800 flex items-center justify-center overflow-hidden p-4">
      <div className="relative w-full max-w-3xl aspect-video bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
        {scene?.image ? (
          <img
            src={scene.image}
            alt="Current scene"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="text-center text-gray-500">
            <p className="text-xl mb-2">{world?.location || 'Loading...'}</p>
            <p>{world?.weather}, {world?.time}</p>
          </div>
        )}

      </div>
    </div>
  )
}
