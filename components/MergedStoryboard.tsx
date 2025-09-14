// components/MergedStoryboard.tsx
'use client';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import type { UIScene } from '@/lib/types';
import SceneCard from '@/components/SceneCard';

export default function MergedStoryboard({
  scenes,
  onUpdate,
  onReorder,
  onGenerateImage,
  onGenerateVideo,
  onSceneClick,
  selectedIndex,
}: {
  scenes: UIScene[];
  onUpdate: (i: number, partial: Partial<UIScene>) => void | Promise<void>;
  onReorder: (next: UIScene[]) => void | Promise<void>;
  onGenerateImage: (i: number) => void | Promise<void>;
  onGenerateVideo: (i: number) => void | Promise<void>;
  onSceneClick?: (index: number) => void;
  selectedIndex?: number | null;
}) {
  const sensors = useSensors(useSensor(PointerSensor));

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      const oldIndex = scenes.findIndex((s) => s.id === active.id);
      const newIndex = scenes.findIndex((s) => s.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;
      const reordered = arrayMove(scenes, oldIndex, newIndex).map((s, idx) => ({ ...s, index: idx + 1 }));
      onReorder(reordered);
    }
  };

  return (
    <div className="overflow-x-auto pb-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={scenes.map((s) => s.id)} strategy={horizontalListSortingStrategy}>
          <div className="flex gap-4 items-start">
            {scenes.map((scene, i) => (
              <div key={scene.id} className="min-w-[320px] flex-shrink-0">
                <SceneCard
                 scene={scene}
                 onChange={(partial) => onUpdate(i, partial)}
                 onGenerateImage={() => onGenerateImage(i)}
                 onGenerateVideo={() => onGenerateVideo(i)}
/>

              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
