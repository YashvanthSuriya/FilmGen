'use client';

import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { UIScene } from '@/lib/types';
import SceneCard from './SceneCard';
import { ChevronDown, ChevronRight, GripVertical } from 'lucide-react';

interface SortableShotProps {
  scenes: UIScene[];
  onUpdate: (i: number, partial: Partial<UIScene>) => void | Promise<void>;
  onReorder: (nextScenes: UIScene[]) => void | Promise<void>;
  onGenerateImage: (i: number) => void | Promise<void>;
  onGenerateVideo: (i: number) => void | Promise<void>;
}

/**
 * Merged sortable list:
 * - Compact header per scene (chevron to expand)
 * - Small drag handle (GripVertical) that owns dnd-kit listeners
 * - Parent-managed expanded state so reorder won't lose open/collapse
 */
export function SortableShot({
  scenes,
  onUpdate,
  onReorder,
  onGenerateImage,
  onGenerateVideo,
}: SortableShotProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  );

  // expanded map: sceneId -> boolean
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = scenes.findIndex((s) => s.id === active.id);
    const newIndex = scenes.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(scenes, oldIndex, newIndex).map((s, i) => ({
      ...s,
      index: i + 1,
    }));
    onReorder(reordered);
  };

  return (
    <div className="space-y-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={scenes.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          {scenes.map((scene, i) => (
            <SortableItem
              key={scene.id}
              id={scene.id}
              scene={scene}
              expanded={!!expanded[scene.id]}
              toggleExpand={() =>
                setExpanded((prev) => ({ ...prev, [scene.id]: !prev[scene.id] }))
              }
              onChange={(partial) => onUpdate(i, partial)}
              onGenerateImage={() => onGenerateImage(i)}
              onGenerateVideo={() => onGenerateVideo(i)}
            />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableItem({
  id,
  scene,
  expanded,
  toggleExpand,
  onChange,
  onGenerateImage,
  onGenerateVideo,
}: {
  id: string;
  scene: UIScene;
  expanded: boolean;
  toggleExpand: () => void;
  onChange: (partial: Partial<UIScene>) => void;
  onGenerateImage: () => void;
  onGenerateVideo: () => void;
}) {
  // note: useSortable returns `attributes` and `listeners`
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style as any} className="rounded-xl border bg-white/5 overflow-hidden">
      {/* Header: separate toggle and drag handle so clicks are not intercepted */}
      <div className="flex items-center justify-between px-4 py-2 select-none">
        <div className="flex items-center gap-2">
          {/* Expand toggle (clicking this toggles) */}
          <button
            type="button"
            onClick={toggleExpand}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            <span className="font-semibold">Scene {scene.index}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Drag handle: attach dnd-kit listeners & attributes here only */}
          <button
            {...listeners}
            {...attributes}
            onClick={(e) => e.stopPropagation()}
            className="p-1 rounded hover:bg-white/10 cursor-grab active:cursor-grabbing"
            aria-label="Drag to reorder"
            title="Drag to reorder"
          >
            <GripVertical size={16} />
          </button>

          <span className="text-xs px-2 py-1 rounded-full bg-white/10">{scene.status}</span>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="p-4 border-t">
          <SceneCard
            scene={scene}
            onChange={onChange}
            onGenerateImage={onGenerateImage}
            onGenerateVideo={onGenerateVideo}
          />
        </div>
      )}
    </div>
  );
}

export default SortableShot;
