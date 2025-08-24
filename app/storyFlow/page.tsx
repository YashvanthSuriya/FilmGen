'use client';
import { useState } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Scene } from '@/lib/types';

function makeId() {
  return Math.random().toString(36).slice(2);
}

// Single shot card (draggable)
function SortableShot({ shot }: { shot: Scene }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: shot.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="w-48 h-40 rounded-2xl shadow-md bg-white overflow-hidden border border-gray-200 cursor-grab"
    >
      {shot.generatedImageUrl ? (
        <img
          src={shot.generatedImageUrl}
          alt={shot.prompt}
          className="w-full h-24 object-cover"
        />
      ) : (
        <div className="w-full h-24 bg-gray-300 flex items-center justify-center text-gray-600 text-xs">
          No Image
        </div>
      )}
      <div className="p-2 text-sm font-medium text-gray-700 truncate">
        {shot.index}. {shot.prompt}
      </div>
    </motion.div>
  );
}

export default function StoryflowPage() {
  const [scenes, setScenes] = useState<Scene[]>([
    { id: makeId(), index: 1, prompt: 'Opening scene', status: 'generated', duration: 6, generatedImageUrl: '/placeholder1.png' },
    { id: makeId(), index: 2, prompt: 'Conflict begins', status: 'generated', duration: 6, generatedImageUrl: '/placeholder2.png' },
    { id: makeId(), index: 3, prompt: 'Climax', status: 'generated', duration: 6, generatedImageUrl: '/placeholder3.png' },
    { id: makeId(), index: 4, prompt: 'Resolution', status: 'draft', duration: 6 },
  ]);

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setScenes((items) => {
        const oldIndex = items.findIndex((s) => s.id === active.id);
        const newIndex = items.findIndex((s) => s.id === over.id);
        return arrayMove(items, oldIndex, newIndex).map((s, i) => ({
          ...s,
          index: i + 1,
        }));
      });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Storyboard Flow</h1>
      <p className="text-white/70 text-sm">
        Drag shots around. Each scene shows its generated image or a placeholder.
      </p>

      <div className="w-full overflow-x-auto p-6 bg-gray-50/10 rounded-2xl shadow-inner">
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={scenes} strategy={horizontalListSortingStrategy}>
            <div className="flex items-center gap-6">
              {scenes.map((shot, idx) => (
                <div key={shot.id} className="flex items-center gap-6">
                  <SortableShot shot={shot} />
                  {idx < scenes.length - 1 && (
                    <ArrowRight className="w-6 h-6 text-gray-400 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
