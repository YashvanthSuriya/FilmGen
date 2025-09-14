// app/api/enqueue/scene/route.ts
import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    // ✅ Use auth-helpers so the client picks up env + session automatically
    const supabase = createRouteHandlerClient({ cookies });

    // get logged-in user
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sceneId, prompt, type, clientJobId } = await req.json();

    if (!sceneId || !prompt || !type) {
      return NextResponse.json(
        { error: "Missing sceneId/prompt/type" },
        { status: 400 }
      );
    }

    // ✅ Insert job with user_id (important!)
    const { data: job, error } = await supabase
      .from("jobs")
      .insert({
        client_job_id: clientJobId ?? null,
        user_id: user.id,
        scene_id: sceneId,
        type,
        prompt,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("❌ Failed to insert job:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // ✅ Update the scene row to "generating"
    await supabase
      .from("scenes")
      .update({ status: "generating" })
      .eq("id", sceneId);

    return NextResponse.json({ ok: true, jobId: job.id });
  } catch (err: any) {
    console.error("enqueue route error", err);
    return NextResponse.json(
      { error: "Internal Server Error", details: err.message },
      { status: 500 }
    );
  }
}
