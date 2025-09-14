'use client';

import { GripVertical } from 'lucide-react';
import type { UIScene } from '@/lib/types';

export default function SortableShotItem({
  scene,
  isActive,
  onClick,
}: {
  scene: UIScene;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-xl border bg-white/5 cursor-pointer transition ${
        isActive ? 'ring-2 ring-indigo-500' : ''
      }`}
      onClick={onClick}
    >
      <GripVertical className="text-white/40 flex-shrink-0" />
      <div className="w-16 h-12 rounded-lg overflow-hidden bg-white/10 flex-shrink-0">
        {scene.generatedImageUrl ? (
          <img src={scene.generatedImageUrl} alt="preview" className="w-full h-full object-cover" />
        ) : scene.styleAssetUrl ? (
          <img src={scene.styleAssetUrl} alt="style" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-xs text-white/50">No Img</div>
        )}
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="font-medium">Scene {scene.index}</div>
        <div className="text-xs text-white/60 truncate">{scene.prompt || 'No prompt yet'}</div>
      </div>
    </div>
  );
}
