import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log("Loaded env:", { SUPABASE_URL: supabaseUrl, HAS_KEY: !!supabaseKey });

if (!supabaseUrl || !supabaseKey) {
  throw new Error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function processJobs() {
  console.log("👀 Checking for jobs...");

  const { data: jobs, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "pending")
    .limit(1);

  if (error) {
    console.error("❌ Error fetching jobs:", error);
    return;
  }

  if (!jobs || jobs.length === 0) {
    console.log("✅ No pending jobs.");
    return;
  }

  for (const job of jobs) {
    console.log(`⚡ Processing job ${job.id} for scene ${job.scene_id}`);

    await supabase.from("jobs").update({ status: "processing" }).eq("id", job.id);

    const url =
      job.type === "video"
        ? `https://placehold.co/600x400?text=Scene+${job.scene_id}+Video`
        : `https://placehold.co/600x400?text=Scene+${job.scene_id}+Image`;

    await new Promise((r) => setTimeout(r, 2000));

    await supabase
      .from("scenes")
      .update({
        status: "generated",
        ...(job.type === "video"
          ? { generated_video_url: url }
          : { generated_image_url: url }),
      })
      .eq("id", job.scene_id);

    await supabase
      .from("jobs")
      .update({
        status: "completed",
        result_url: url,
      })
      .eq("id", job.id);

    console.log(`✅ Job ${job.id} completed!`);
  }
}

setInterval(processJobs, 5000);
