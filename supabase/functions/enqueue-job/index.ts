// @ts-nocheck
// supabase/functions/enqueue-job/index.ts
import { serve } from "https://deno.land/std@0.201.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.23.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const UPSTASH_REDIS_REST_URL = Deno.env.get("UPSTASH_REDIS_REST_URL")!;
const UPSTASH_REDIS_REST_TOKEN = Deno.env.get("UPSTASH_REDIS_REST_TOKEN")!;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !SUPABASE_ANON_KEY || !UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) {
  console.error("Missing required env vars for enqueue-job");
}

function isValidUuid(s) {
  return typeof s === "string" && /^[0-9a-fA-F-]{36,36}$/.test(s);
}

async function upstashRpush(key, value) {
  // call upstash REST rpush with simple retry
  const url = `${UPSTASH_REDIS_REST_URL}/rpush/${encodeURIComponent(key)}`;
  const body = JSON.stringify([value]); // array of values
  for (let i = 0; i < 3; i++) {
    const resp = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${UPSTASH_REDIS_REST_TOKEN}`,
        "Content-Type": "application/json",
      },
      body,
    });
    if (resp.ok) return resp;
    // small backoff
    await new Promise((r) => setTimeout(r, 200 * (i + 1)));
  }
  throw new Error("Upstash rpush failed after retries");
}

serve(async (req) => {
  try {
    if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) return new Response(JSON.stringify({ error: "Missing Bearer token" }), { status: 401 });
    const accessToken = authHeader.replace("Bearer ", "");

    // validate token and get user
    const supabaseAnon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
    const { data: { user }, error: userErr } = await supabaseAnon.auth.getUser(accessToken);
    if (userErr || !user) return new Response(JSON.stringify({ error: "Invalid access token" }), { status: 401 });

    const payload = await req.json().catch(() => ({}));
    const sceneId = payload.sceneId ?? payload.scene_id;
    const type = payload.type;
    const prompt = payload.prompt;
    const negativePrompt = payload.negativePrompt ?? payload.negative_prompt ?? null;
    const metadata = payload.metadata ?? null;
    const clientJobId = payload.clientJobId ?? payload.client_job_id ?? null;

    if (!sceneId || !type || !prompt) {
      return new Response(JSON.stringify({ error: "Missing required: sceneId, type, prompt" }), { status: 400 });
    }
    if (!["image", "video"].includes(type)) {
      return new Response(JSON.stringify({ error: "Invalid type" }), { status: 400 });
    }

    // service client for DB operations (bypass RLS)
    const supabaseService = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // dedupe by clientJobId if provided
    if (clientJobId) {
      const { data: existing } = await supabaseService
        .from("jobs")
        .select("id,status,result_url")
        .eq("client_job_id", clientJobId)
        .limit(1)
        .maybeSingle();
      if (existing) {
        // return existing job info (id + status)
        return new Response(JSON.stringify({ jobId: existing.id, status: existing.status, result_url: existing.result_url }), { status: 200 });
      }
    }

    // insert job
    const insertObj = {
      client_job_id: clientJobId,
      user_id: user.id,
      scene_id: sceneId,
      type,
      prompt,
      negative_prompt: negativePrompt,
      metadata,
      status: "pending",
      attempts: 0,
      max_attempts: (metadata && metadata.max_attempts) ? metadata.max_attempts : 3,
      priority: (metadata && metadata.priority) ? metadata.priority : 0,
      scheduled_at: metadata?.scheduled_at ?? null
    };

    const { data: job, error: insertErr } = await supabaseService
      .from("jobs")
      .insert(insertObj)
      .select()
      .single();

    if (insertErr || !job) {
      console.error("DB insert error", insertErr);
      return new Response(JSON.stringify({ error: "Failed to insert job" }), { status: 500 });
    }

    // push to Redis
    const jobPayload = {
      job_id: job.id,
      user_id: user.id,
      scene_id: sceneId,
      type,
      prompt,
      negative_prompt: negativePrompt,
      metadata,
      created_at: job.created_at
    };
    try {
      await upstashRpush("job-queue", JSON.stringify(jobPayload));
    } catch (err) {
      console.error("Upstash push failed", err);
      // mark job failed in DB (service role)
      await supabaseService.from("jobs").update({ status: "failed", error: "Upstash push failed" }).eq("id", job.id);
      return new Response(JSON.stringify({ error: "Failed to push job to queue" }), { status: 500 });
    }

    return new Response(JSON.stringify({ jobId: job.id, status: "pending" }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }), { status: 500 });
  }
});
