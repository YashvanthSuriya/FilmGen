'use client'

import SceneCard from './SceneCard'
import { useState } from 'react'
import type { UIScene } from '@/lib/types'

export default function StoryboardTimeline({
  scenes,
  onUpdate,
  onReorder,
  onGenerateImage,
  onGenerateVideo,
}: {
  scenes: UIScene[]
  onUpdate: (i: number, partial: Partial<UIScene>) => void | Promise<void>
  onReorder: (next: UIScene[]) => void | Promise<void>
  onGenerateImage: (i: number) => void | Promise<void>
  onGenerateVideo: (i: number) => void | Promise<void>
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)

  // Handle when the user starts dragging a scene
  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
    setIsDragging(true)
  }

  // Handle when the user drops the scene to reorder
  const handleDragEnd = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) return
    const updatedScenes = [...scenes]
    const [removed] = updatedScenes.splice(draggedIndex, 1)
    updatedScenes.splice(index, 0, removed)
    onReorder(updatedScenes)
    setIsDragging(false)
    setDraggedIndex(null)
  }

  return (
    <div className="overflow-x-auto pb-4">
      {/* Horizontal Scroll Container */}
      <div className="flex gap-4">
        {scenes.map((scene, index) => (
          <div
            key={scene.id}
            className={`min-w-[280px] flex-shrink-0 cursor-pointer ${
              isDragging ? 'opacity-50' : ''
            }`}
            draggable
            onDragStart={() => handleDragStart(index)}
            onDragEnd={() => handleDragEnd(index)}
          >
            <SceneCard
              scene={scene}
              onChange={(partial) => onUpdate(index, partial)}
              onGenerateImage={() => onGenerateImage(index)}
              onGenerateVideo={() => onGenerateVideo(index)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
