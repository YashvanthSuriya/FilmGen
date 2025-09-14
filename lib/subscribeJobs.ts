// lib/subscribeJobs.ts
import { SupabaseClient } from "@supabase/supabase-js";

export type JobUpdate = {
  id: string;
  status: string;
  scene_id?: string;
  generated_image_url?: string | null;
  generated_video_url?: string | null;
  result_url?: string | null;
};

export function subscribeJobs(
  supabase: SupabaseClient,
  jobId: string,
  onUpdate: (update: JobUpdate) => void
) {
  const channel = supabase
    .channel("jobs-updates")
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "jobs",
        filter: `id=eq.${jobId}`,
      },
      (payload) => {
        onUpdate(payload.new as JobUpdate);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
