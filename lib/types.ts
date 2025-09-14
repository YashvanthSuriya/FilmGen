// ---------- DB Types (match Supabase) ----------
export interface Storyboard {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'generating' | 'done' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface Scene {
  id: string;
  storyboard_id: string;
  order_index: number;
  prompt: string;
  status: 'draft' | 'generating' | 'generated' | 'failed';
  duration: number;
  style_ref_url?: string | null;
  generated_image_url?: string | null;
  generated_video_url?: string | null;
  created_at: string;
  updated_at: string;
}

// ---------- UI Types (local React state) ----------
// What all UI components (Timeline/Grid/Sortable) will use consistently.
export interface UIScene {
  id: string;
  storyboardId: string;
  index: number; // derived from order_index
  prompt: string;
  status: 'draft' | 'generating' | 'generated';
  duration: number;
  styleAssetUrl?: string;
  generatedImageUrl?: string;
  generatedVideoUrl?: string;
}

export interface StoryboardUI {
  // The DB storyboard + local UI fields we care about on screen
  id: string;
  userId: string;
  title: string;
  overallDirection: string; // local-only for UI form
  scenes: UIScene[];
}

// Small helper for queue type if your GenerationQueue component needs it
export interface QueueItem {
  id: string;
  label: string;
  type?: string;
  status?: string;
}
