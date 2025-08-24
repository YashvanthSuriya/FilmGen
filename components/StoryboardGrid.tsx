'use client';
import SceneCard from './SceneCard';
import type { Scene } from '@/lib/types';

export default function StoryboardGrid({ scenes, onUpdate, onGenerateImage, onGenerateVideo } : {
  scenes: Scene[];
  onUpdate: (i:number, partial: Partial<Scene>)=>void;
  onGenerateImage: (i:number)=>void;
  onGenerateVideo: (i:number)=>void;
}) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {scenes.map((scene, i)=> (
        <SceneCard
          key={scene.id}
          scene={scene}
          onChange={(p)=>onUpdate(i,p)}
          onGenerateImage={()=>onGenerateImage(i)}
          onGenerateVideo={()=>onGenerateVideo(i)}
        />
      ))}
    </div>
  );
}
