'use client';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import SceneCard from './SceneCard';
import type { Scene } from '@/lib/types';

export default function StoryboardTimeline({
  scenes,
  onUpdate,
  onReorder,
  onGenerateImage,
  onGenerateVideo,
}: {
  scenes: Scene[];
  onUpdate: (i: number, partial: Partial<Scene>) => void;
  onReorder: (nextScenes: Scene[]) => void;
  onGenerateImage: (i: number) => void;
  onGenerateVideo: (i: number) => void;
}) {
  // When user edits the order number
  const handleOrderChange = (i: number, newIndex: number) => {
    if (isNaN(newIndex) || newIndex < 1) return;

    const clamped = Math.min(newIndex, scenes.length);

    // Move scene i → newIndex
    const updated = [...scenes];
    const [moved] = updated.splice(i, 1);
    updated.splice(clamped - 1, 0, moved);

    // Reassign indices
    const reordered = updated.map((s, idx) => ({ ...s, index: idx + 1 }));
    onReorder(reordered);
  };

  return (
    <div className="overflow-x-auto">
      <div className="flex items-start gap-6 pb-6">
        {scenes.map((scene, idx) => (
          <div key={scene.id} className="flex items-center gap-6">
            <motion.div
              className="w-[320px] shrink-0 bg-white/5 rounded-xl p-3"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Top bar with Order input and label */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-white/70">Order</label>
                  <input
                    type="number"
                    value={scene.index}
                    min={1}
                    max={scenes.length}
                    onChange={(e) =>
                      handleOrderChange(idx, parseInt(e.target.value, 10))
                    }
                    className="w-16 bg-white/10 text-white rounded px-2 py-1 text-sm"
                  />
                </div>
                <div className="text-sm font-medium text-white truncate max-w-[140px]">
                  {scene.prompt || 'Untitled'}
                </div>
              </div>

              {/* Scene card UI */}
              <SceneCard
                scene={scene}
                onChange={(partial) => onUpdate(idx, partial)}
                onGenerateImage={() => onGenerateImage(idx)}
                onGenerateVideo={() => onGenerateVideo(idx)}
              />
            </motion.div>

            {idx < scenes.length - 1 && (
              <ArrowRight className="w-6 h-6 text-gray-400 flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
