export type SceneStatus = 'draft' | 'queued' | 'generating' | 'generated' | 'approved' | 'needs_regen' | 'failed';

export interface Scene {
  id: string;
  index: number;
  prompt: string;
  status: SceneStatus;
  duration: number; // seconds
  styleAssetUrl?: string;
  generatedImageUrl?: string;
  generatedVideoUrl?: string;
}

export interface Storyboard {
  id: string;
  title: string;
  overallDirection: string;
  scenes: Scene[];
}
