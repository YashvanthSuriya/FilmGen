"use client";

import { useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { subscribeJobs, JobUpdate } from "@/lib/subscribeJobs";

export default function TestPage() {
  const supabase = createClientComponentClient();
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("idle");

  const submitJob = async () => {
    setStatus("submitting...");

    const res = await fetch("/api/submit-job", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "Make me a short AI movie" }),
    });

    const data = await res.json();
    if (!data.jobId) {
      setStatus("error: no jobId returned");
      return;
    }

    setJobId(data.jobId);
    setStatus("pending");

    // subscribe for updates to this job
    subscribeJobs(supabase, data.jobId, (update: JobUpdate) => {
      setStatus(update.status);
    });
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">🎬 AI Movie Studio Test</h1>

      <button
        onClick={submitJob}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow"
      >
        Submit Job
      </button>

      <div className="mt-4">
        <p>
          <strong>Job ID:</strong> {jobId ?? "none"}
        </p>
        <p>
          <strong>Status:</strong> {status}
        </p>
      </div>
    </div>
  );
}
