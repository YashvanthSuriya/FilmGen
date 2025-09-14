import type { Scene, UIScene } from '@/lib/types';

// DB -> UI
export function dbSceneToUI(row: Scene): UIScene {
  return {
    id: row.id,
    storyboardId: row.storyboard_id,
    index: row.order_index,
    prompt: row.prompt,
    status: row.status === 'failed' ? 'draft' : (row.status as 'draft' | 'generating' | 'generated'),
    duration: row.duration,
    styleAssetUrl: row.style_ref_url || undefined,
    generatedImageUrl: row.generated_image_url || undefined,
    generatedVideoUrl: row.generated_video_url || undefined,
  };
}

// UI -> DB (partial patch helper)
export function uiPartialToDb(partial: Partial<UIScene>): Partial<Scene> {
  const out: Partial<Scene> = {};
  if (partial.prompt !== undefined) out.prompt = partial.prompt;
  if (partial.status !== undefined) out.status = partial.status;
  if (partial.duration !== undefined) out.duration = partial.duration;
  if (partial.index !== undefined) out.order_index = partial.index;
  if (partial.styleAssetUrl !== undefined) out.style_ref_url = partial.styleAssetUrl || null;
  if (partial.generatedImageUrl !== undefined) out.generated_image_url = partial.generatedImageUrl || null;
  if (partial.generatedVideoUrl !== undefined) out.generated_video_url = partial.generatedVideoUrl || null;
  return out;
}
