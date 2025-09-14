'use client'

import type { UIScene } from '@/lib/types'

export default function GenerationQueue({
  feed,
  scenes,
}: {
  feed: (fn: (push: (i: any) => void) => void) => void
  scenes?: UIScene[]
}) {
  return (
    <div className="card p-4 space-y-3">
      <h2 className="font-semibold">⚡ Generation Queue</h2>

      {(!scenes || scenes.length === 0) && (
        <p className="text-sm text-white/60">No active generations</p>
      )}

      {scenes?.map((scene) =>
        scene.status === 'generating' ? (
          <div
            key={scene.id}
            className="p-2 rounded-lg bg-indigo-600/20 text-sm text-white/80 flex justify-between"
          >
            <span>Scene {scene.index}</span>
            <span className="animate-pulse">Generating…</span>
          </div>
        ) : null
      )}
    </div>
  )
}
