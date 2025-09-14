'use client';
import { useRef } from 'react';
import type { UIScene } from '@/lib/types';
import { Upload, Play, Image as ImgIcon, Wand2, Loader2, Video } from 'lucide-react';

export default function SceneCard({
  scene,
  onChange,
  onGenerateImage,
  onGenerateVideo,
}: {
  scene: UIScene;
  onChange: (partial: Partial<UIScene>) => void;
  onGenerateImage: () => void;
  onGenerateVideo: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="card space-y-3">
      {/* Prompt textarea */}
      <textarea
        className="w-full bg-white/5 rounded-xl p-3 outline-none min-h-[80px]"
        value={scene.prompt}
        placeholder="Describe what should happen in this scene..."
        onChange={(e) => onChange({ prompt: e.target.value })}
      />

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2 items-center">
        <button
          type="button"
          className="button"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={16} className="mr-2" />
          Override Image
        </button>

        <input
          hidden
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            const url = URL.createObjectURL(f);
            onChange({ styleAssetUrl: url });
          }}
        />

        <button className="button" onClick={onGenerateImage}>
          <Wand2 size={16} className="mr-2" />
          Generate Image
        </button>

        <button className="button" onClick={onGenerateVideo}>
          <Play size={16} className="mr-2" />
          Generate Video
        </button>
      </div>

      {/* Preview section */}
      <div className="grid grid-cols-2 gap-3">
        {/* Style Reference */}
        <div>
          <div className="text-xs mb-1 text-white/70">Style Ref</div>
          {scene.styleAssetUrl ? (
            <img
              src={scene.styleAssetUrl}
              className="rounded-xl w-full h-40 object-cover"
            />
          ) : (
            <div className="rounded-xl w-full h-40 grid place-items-center bg-white/5 text-white/50">
              <ImgIcon /> No image
            </div>
          )}
        </div>

        {/* Generated Asset */}
        <div>
          <div className="text-xs mb-1 text-white/70">Generated</div>
          {scene.status === 'generating' ? (
            <div className="rounded-xl w-full h-40 grid place-items-center bg-white/5 text-white/70 animate-pulse">
              <Loader2 className="animate-spin" />
            </div>
          ) : scene.generatedImageUrl ? (
            <img
              src={scene.generatedImageUrl}
              className="rounded-xl w-full h-40 object-cover"
            />
          ) : scene.generatedVideoUrl ? (
            <video
              src={scene.generatedVideoUrl}
              controls
              className="rounded-xl w-full h-40 object-cover"
            />
          ) : (
            <div className="rounded-xl w-full h-40 grid place-items-center bg-white/5 text-white/50">
              <ImgIcon /> Not yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
