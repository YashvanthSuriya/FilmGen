"use client";
import { useState } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableShot } from "./SortableShot";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function Storyboard() {
  const [shots, setShots] = useState([
    { id: "1", title: "Opening Scene", thumbnail: "/thumb1.jpg" },
    { id: "2", title: "Character Intro", thumbnail: "/thumb2.jpg" },
    { id: "3", title: "Action Sequence", thumbnail: "/thumb3.jpg" },
  ]);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      setShots((shots) => {
        const oldIndex = shots.findIndex((s) => s.id === active.id);
        const newIndex = shots.findIndex((s) => s.id === over.id);
        return arrayMove(shots, oldIndex, newIndex);
      });
    }
  };

  return (
    <div className="w-full overflow-x-auto p-6 bg-gray-50 rounded-2xl shadow-inner">
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={shots} strategy={horizontalListSortingStrategy}>
          <div className="flex items-center gap-6">
            {shots.map((shot, idx) => (
              <div key={shot.id} className="flex items-center gap-6">
                <SortableShot shot={shot} />
                {idx < shots.length - 1 && (
                  <ArrowRight className="w-6 h-6 text-gray-400 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="mt-6">
        <Button
          onClick={() =>
            setShots([
              ...shots,
              {
                id: Date.now().toString(),
                title: `New Shot ${shots.length + 1}`,
                thumbnail: "/thumb-placeholder.jpg",
              },
            ])
          }
        >
          + Add Shot
        </Button>
      </div>
    </div>
  );
}
