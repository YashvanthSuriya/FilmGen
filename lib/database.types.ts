// lib/database.types.ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      storyboards: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          status: 'draft' | 'generating' | 'done' | 'failed';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          status?: 'draft' | 'generating' | 'done' | 'failed';
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['storyboards']['Insert']>;
      };

      scenes: {
        Row: {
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
        };
        Insert: {
          id?: string;
          storyboard_id: string;
          order_index: number;
          prompt: string;
          status?: 'draft' | 'generating' | 'generated' | 'failed';
          duration: number;
          style_ref_url?: string | null;
          generated_image_url?: string | null;
          generated_video_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['scenes']['Insert']>;
      };
    };
  };
}
