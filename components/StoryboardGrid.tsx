'use client';

import type { UIScene } from '@/lib/types';
import SceneCard from '@/components/SceneCard';

export default function StoryboardGrid({
  scenes,
  onUpdate,
  onGenerateImage,
  onGenerateVideo,
}: {
  scenes: UIScene[];
  onUpdate: (i: number, partial: Partial<UIScene>) => void | Promise<void>;
  onGenerateImage: (i: number) => void | Promise<void>;
  onGenerateVideo: (i: number) => void | Promise<void>;
}) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {scenes.map((scene, i) => (
        <SceneCard
          key={scene.id}
          scene={scene}
          onChange={(p) => onUpdate(i, p)}
          onGenerateImage={() => onGenerateImage(i)}
          onGenerateVideo={() => onGenerateVideo(i)}
        />
      ))}
    </div>
  );
}
