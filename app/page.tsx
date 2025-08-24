'use client';
import { useCallback, useState } from 'react';
import PromptForm from '@/components/PromptForm';
import StoryboardTimeline from '@/components/StoryboardTimeline';
import StitchPanel from '@/components/StitchPanel';
import GenerationQueue from '@/components/GenerationQueue';
import type { Scene, Storyboard } from '@/lib/types';

const DEFAULT_SCENE_COUNT = 5;

function makeId() {
  return Math.random().toString(36).slice(2);
}

export default function HomePage() {
  const [board, setBoard] = useState<Storyboard>({
    id: makeId(),
    title: 'My First Film',
    overallDirection: '',
    scenes: Array.from({ length: DEFAULT_SCENE_COUNT }).map((_, i) => ({
      id: makeId(),
      index: i + 1,
      prompt: '',
      status: 'draft',
      duration: 6,
    })),
  });

  const pushQueue = useCallback((fn: (push: (i: any) => void) => void) => {
    fn(() => {});
  }, []);

  const onCreateStyle = (fileUrl?: string, prompt?: string) => {
    setBoard((s) => {
      const next = { ...s };
      next.scenes[0].styleAssetUrl = fileUrl;
      if (prompt && !next.scenes[0].prompt) next.scenes[0].prompt = prompt;
      return next;
    });
  };

  const updateScene = (i: number, partial: Partial<Scene>) => {
    setBoard((s) => {
      const next = { ...s, scenes: s.scenes.slice() } as Storyboard;
      next.scenes[i] = { ...next.scenes[i], ...partial };
      return next;
    });
  };

  const updateScenes = (nextScenes: Scene[]) => {
    setBoard((s) => ({
      ...s,
      scenes: nextScenes,
    }));
  };

  const generateImage = (i: number) => {
    setBoard((s) => {
      const next = { ...s, scenes: s.scenes.slice() };
      next.scenes[i].status = 'generating';
      return next;
    });
    setTimeout(() => {
      setBoard((s) => {
        const next = { ...s, scenes: s.scenes.slice() };
        const scene = next.scenes[i];
        const url =
          scene.styleAssetUrl ||
          `data:image/svg+xml;utf8,` +
            encodeURIComponent(`
          <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'>
            <defs>
              <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
                <stop stop-color='%237c5cff' offset='0'/>
                <stop stop-color='%2300c8ff' offset='1'/>
              </linearGradient>
            </defs>
            <rect width='800' height='450' fill='url(%23g)' />
            <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='28' fill='white' font-family='sans-serif'>
              Scene ${scene.index} • Generated
            </text>
          </svg>
        `);
        scene.generatedImageUrl = url as string;
        scene.status = 'generated';
        return next;
      });
    }, 900);
  };

  const generateVideo = (i: number) => {
    setBoard((s) => {
      const next = { ...s, scenes: s.scenes.slice() };
      next.scenes[i].status = 'generating';
      return next;
    });
    setTimeout(() => {
      setBoard((s) => {
        const next = { ...s, scenes: s.scenes.slice() };
        const scene = next.scenes[i];
        scene.generatedVideoUrl = ''; // placeholder
        scene.status = 'generated';
        return next;
      });
    }, 1200);
  };

  const stitch = async () => {
    const images = board.scenes
      .map((s) => s.generatedImageUrl || s.styleAssetUrl)
      .filter(Boolean) as string[];
    const cols = 3;
    const rows = Math.ceil(images.length / cols);
    const cellW = 400,
      cellH = 225,
      pad = 16;
    const width = cols * cellW + (cols + 1) * pad;
    const height = rows * cellH + (rows + 1) * pad + 60;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0b0d10';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#e8eef7';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(board.title + ' — Storyboard', pad, 40);

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (idx >= images.length) break;
        const x = pad + c * (cellW + pad);
        const y = 60 + pad + r * (cellH + pad);
        await new Promise<void>((res) => {
          const im = new Image();
          im.crossOrigin = 'anonymous';
          im.onload = () => {
            ctx.drawImage(im, x, y, cellW, cellH);
            res();
          };
          im.onerror = () => {
            ctx.fillStyle = '#222';
            ctx.fillRect(x, y, cellW, cellH);
            res();
          };
          im.src = images[idx++]!;
        });
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(x, y + cellH - 28, cellW, 28);
        ctx.fillStyle = '#fff';
        ctx.font = '600 14px system-ui, sans-serif';
        ctx.fillText(`Scene ${idx}`, x + 8, y + cellH - 10);
      }
    }
    return canvas.toDataURL('image/png');
  };

  const scenes = board.scenes;

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Film Info */}
      <section className="card p-5 space-y-4">
        <h1 className="text-xl font-bold">🎬 Project Info</h1>
        <div className="flex flex-col gap-3">
          <label className="text-sm text-white/70">Film Title</label>
          <input
            value={board.title}
            onChange={(e) => setBoard({ ...board, title: e.target.value })}
            className="bg-white/5 rounded-xl px-3 py-2 outline-none"
          />
        </div>
        <div className="flex flex-col gap-3">
          <label className="text-sm text-white/70">Overall Direction</label>
          <textarea
            value={board.overallDirection}
            onChange={(e) =>
              setBoard({ ...board, overallDirection: e.target.value })
            }
            className="bg-white/5 rounded-xl p-3 outline-none min-h-[80px]"
            placeholder="Tone, pacing, narrative beats..."
          />
        </div>
      </section>

      {/* Style + Timeline */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <PromptForm onCreateStyle={onCreateStyle} />
          <StoryboardTimeline
            scenes={scenes}
            onUpdate={updateScene}
            onReorder={updateScenes}
            onGenerateImage={generateImage}
            onGenerateVideo={generateVideo}
          />
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <GenerationQueue feed={pushQueue} />
          <StitchPanel onStitch={stitch} />
          <div className="card p-4">
            <h2 className="font-semibold mb-2">📤 Export</h2>
            <button
              onClick={() => {
                const exportData = JSON.stringify(board, null, 2);
                const blob = new Blob([exportData], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${board.title.replace(/\s+/g, '_')}_storyboard.json`;
                a.click();
              }}
              className="bg-indigo-600 text-white px-3 py-2 rounded-xl hover:bg-indigo-500 w-full"
            >
              Export JSON
            </button>
          </div>

          <div className="card p-4">
            <h2 className="font-semibold mb-2">💡 Tips</h2>
            <ul className="list-disc pl-5 text-sm text-white/80 space-y-1">
              <li>Set a style reference in Scene 1 for consistency.</li>
              <li>Use “Generate Image” to simulate keyframe creation.</li>
              <li>“Stitch” builds a downloadable storyboard PNG.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
