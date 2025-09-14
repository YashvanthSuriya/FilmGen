'use client';

import { useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import type { Storyboard, UIScene, StoryboardUI } from '@/lib/types';
import { dbSceneToUI, uiPartialToDb } from '@/lib/sceneMapper';
import LogoutButton from '@/components/LogoutButton';
import PromptInput from '@/components/PromptInput';
import { SortableShot } from '@/components/SortableShot';
import GenerationQueue from '@/components/GenerationQueue';
import StitchPanel from '@/components/StitchPanel';
import ProjectSidebar from '@/components/ProjectSidebar';

function makeId() {
  return Math.random().toString(36).slice(2);
}

export default function HomePageContent({ user }: { user: User }) {
  const [projects, setProjects] = useState<Storyboard[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [board, setBoard] = useState<StoryboardUI | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    loadStoryboards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  async function loadStoryboards() {
    const { data: boards, error } = await supabase
      .from('storyboards')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('loadStoryboards error', error);
      return;
    }

    let bList = boards || [];

    if (!bList.length) {
      const { data: created, error: cErr } = await supabase
        .from('storyboards')
        .insert({ user_id: user.id, title: 'My First Film', status: 'draft' })
        .select()
        .single();

      if (cErr) {
        console.error('create default storyboard error', cErr);
        return;
      }
      bList = [created];
    }

    setProjects(bList as Storyboard[]);

    const defaultId = selectedId ?? (bList[0] && (bList[0] as any).id);
    if (defaultId) {
      setSelectedId(defaultId);
      await loadBoard(defaultId, bList as Storyboard[]);
    }
  }

  async function loadBoard(boardId: string, boardsList?: Storyboard[]) {
    const sb = (boardsList || projects).find((b) => b.id === boardId);
    if (!sb) {
      console.warn('loadBoard: storyboard not found', boardId);
      return;
    }

    const { data: rows, error } = await supabase
      .from('scenes')
      .select('*')
      .eq('storyboard_id', sb.id)
      .order('order_index', { ascending: true });

    if (error) {
      console.error('loadBoard fetch scenes error', error);
    }

    const uiScenes: UIScene[] = (rows || []).map(dbSceneToUI);

    const ensured = uiScenes.length
      ? uiScenes
      : Array.from({ length: 5 }).map((_, i) => ({
          id: makeId(),
          storyboardId: sb!.id,
          index: i + 1,
          prompt: '',
          status: 'draft' as const,
          duration: 6,
        }));

    setBoard({
      id: sb.id,
      userId: (sb as any).user_id,
      title: (sb as any).title,
      overallDirection: '',
      scenes: ensured,
    });
  }

  const createStoryboard = useCallback(async () => {
    const title = 'Untitled Project';
    const { data, error } = await supabase
      .from('storyboards')
      .insert({ user_id: user.id, title, status: 'draft' })
      .select()
      .single();

    if (error) {
      console.error('createStoryboard error', error);
      return;
    }

    setProjects((prev) => [...prev, data as Storyboard]);
    setSelectedId(data.id);
    await loadBoard(data.id, [...projects, data as Storyboard]);
  }, [user.id, projects]);

  const updateTitle = useCallback(
    async (title: string) => {
      if (!board) return;
      setBoard({ ...board, title });
      await supabase.from('storyboards').update({ title }).eq('id', board.id);
      setProjects((prev) => prev.map((p) => (p.id === board.id ? { ...p, title } : p)));
    },
    [board]
  );

  const ensureSceneInDb = useCallback(async (scene: UIScene): Promise<string> => {
    const looksUUID = scene.id.includes('-') && scene.id.length > 20;
    if (looksUUID) return scene.id;

    const { data, error } = await supabase
      .from('scenes')
      .insert({
        storyboard_id: scene.storyboardId,
        order_index: scene.index,
        prompt: scene.prompt,
        status: scene.status,
        duration: scene.duration,
        style_ref_url: scene.styleAssetUrl || null,
        generated_image_url: scene.generatedImageUrl || null,
        generated_video_url: scene.generatedVideoUrl || null,
      })
      .select()
      .single();

    if (error) {
      console.error('Insert scene failed:', error);
      return scene.id;
    }
    return data.id as string;
  }, []);

  const updateScene = useCallback(
    async (i: number, partial: Partial<UIScene>) => {
      if (!board) return;
      const next = { ...board, scenes: board.scenes.slice() };
      const target = { ...next.scenes[i], ...partial } as UIScene;
      next.scenes[i] = target;
      setBoard(next);

      const id = await ensureSceneInDb(target);
      const patch = uiPartialToDb(partial);
      if (Object.keys(patch).length) {
        await supabase.from('scenes').update(patch).eq('id', id);
      }
      if (id !== next.scenes[i].id) {
        const withRealId = { ...next };
        withRealId.scenes[i] = { ...withRealId.scenes[i], id };
        setBoard(withRealId);
      }
    },
    [board, ensureSceneInDb]
  );

  // --------- FIXED reorder ---------
  const onReorder = useCallback(
    async (nextScenes: UIScene[]) => {
      if (!board) return;
      setBoard({ ...board, scenes: nextScenes });

      const ids = await Promise.all(nextScenes.map(ensureSceneInDb));
      await Promise.all(
        ids.map((id, idx) =>
          supabase.from('scenes').update({ order_index: idx + 1 }).eq('id', id)
        )
      );
    },
    [board, ensureSceneInDb]
  );

  const addScene = useCallback(async () => {
    if (!board) return;
    const index = board.scenes.length + 1;
    const draft: UIScene = {
      id: makeId(),
      storyboardId: board.id,
      index,
      prompt: '',
      status: 'draft',
      duration: 6,
    };
    const realId = await ensureSceneInDb(draft);
    const final = { ...draft, id: realId };
    setBoard({ ...board, scenes: [...board.scenes, final] });
  }, [board, ensureSceneInDb]);

  // ---------- enqueue API call ----------
  const generateImage = useCallback(
    async (i: number) => {
      const scene = board?.scenes[i];
      if (!scene) return;
      await updateScene(i, { status: 'generating' });
      const realId = await ensureSceneInDb(scene);

      try {
        const res = await fetch('/api/enqueue/scene', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sceneId: realId,
            prompt: scene.prompt || '',
            type: 'image',
          }),
        });
        const payload = await res.json();
        if (!res.ok) {
          console.error('Enqueue failed', payload);
          await updateScene(i, { status: 'draft' });
        } else {
          console.log('Enqueued job', payload);
        }
      } catch (err) {
        console.error('Network enqueue error', err);
        await updateScene(i, { status: 'draft' });
      }
    },
    [board, updateScene, ensureSceneInDb]
  );

  const generateVideo = useCallback(
    async (i: number) => {
      const scene = board?.scenes[i];
      if (!scene) return;
      await updateScene(i, { status: 'generating' });
      const realId = await ensureSceneInDb(scene);

      try {
        const res = await fetch('/api/enqueue/scene', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sceneId: realId,
            prompt: scene.prompt || '',
            type: 'video',
          }),
        });
        const payload = await res.json();
        if (!res.ok) {
          console.error('Enqueue failed', payload);
          await updateScene(i, { status: 'draft' });
        } else {
          console.log('Enqueued job', payload);
        }
      } catch (err) {
        console.error('Network enqueue error', err);
        await updateScene(i, { status: 'draft' });
      }
    },
    [board, updateScene, ensureSceneInDb]
  );

  // ---------- FIXED stitch: Promise<string> ----------
  const stitch = useCallback(async (): Promise<string> => {
    if (!board) return '';
    const images = board.scenes
      .map((s) => s.generatedImageUrl || s.styleAssetUrl)
      .filter(Boolean) as string[];
    const cols = 3;
    const rows = Math.ceil(images.length / cols);
    const cellW = 400, cellH = 225, pad = 16;
    const width = cols * cellW + (cols + 1) * pad;
    const height = rows * cellH + (rows + 1) * pad + 60;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0b0d10'; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#e8eef7'; ctx.font = 'bold 22px system-ui, sans-serif';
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
          im.onload = () => { ctx.drawImage(im, x, y, cellW, cellH); res(); };
          im.onerror = () => { ctx.fillStyle = '#222'; ctx.fillRect(x, y, cellW, cellH); res(); };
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
  }, [board]);

  if (!projects.length) return <div className="p-6">Loading projects…</div>;
  if (!board) return <div className="p-6">Loading project…</div>;

  return (
    <div className="flex h-screen">
      <ProjectSidebar
        projects={projects}
        currentProjectId={board?.id ?? null}
        collapsed={sidebarCollapsed}
        onSelect={async (id) => {
          setSelectedId(id);
          await loadBoard(id);
        }}
        onCreate={createStoryboard}
        onToggle={() => setSidebarCollapsed((s) => !s)}
      />

      <main className="flex-1 overflow-auto p-6">
        <div className="flex justify-end mb-4">
          <LogoutButton />
        </div>

        <section className="card p-5 space-y-4">
          <h1 className="text-xl font-bold">🎬 Project Info</h1>
          <div className="flex flex-col gap-3">
            <label className="text-sm text-white/70">Film Title</label>
            <input
              value={board.title}
              onChange={(e) => updateTitle(e.target.value)}
              className="bg-white/5 rounded-xl px-3 py-2 outline-none"
            />
          </div>
          <div className="flex flex-col gap-3">
            <label className="text-sm text-white/70">Overall Direction</label>
            <textarea
              value={board.overallDirection}
              onChange={(e) => setBoard({ ...board, overallDirection: e.target.value })}
              className="bg-white/5 rounded-xl p-3 outline-none min-h-[80px]"
              placeholder="Tone, pacing, narrative beats..."
            />
          </div>
          <div>
            <button className="button" onClick={addScene}>+ Add Scene</button>
          </div>
        </section>

        {board.scenes.length > 0 && (
          <PromptInput
            sceneId={board.scenes[0].id}
            onSubmit={async (prompt) => {
              await updateScene(0, { prompt });
            }}
          />
        )}

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          <div className="lg:col-span-2 space-y-6">
            <SortableShot
              scenes={board.scenes}
              onUpdate={updateScene}
              onReorder={onReorder} /* ✅ FIXED */
              onGenerateImage={generateImage}
              onGenerateVideo={generateVideo}
            />
          </div>

          <div className="space-y-6">
            <GenerationQueue feed={() => {}} />
            <StitchPanel onStitch={stitch} /> {/* ✅ FIXED */}
          </div>
        </div>
      </main>
    </div>
  );
}
