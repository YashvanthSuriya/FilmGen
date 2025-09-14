import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function enqueueJob({
  sceneId,
  type,
  prompt,
  negativePrompt,
}: {
  sceneId: string;
  type: 'image' | 'video';
  prompt: string;
  negativePrompt?: string;
}) {
  const { data: { session } } = await supabase.auth.getSession();
  const accessToken = session?.access_token;
  if (!accessToken) throw new Error('Not logged in');

  const resp = await fetch(process.env.NEXT_PUBLIC_ENQUEUE_FN_URL!, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ sceneId, type, prompt, negativePrompt }),
  });

  if (!resp.ok) throw new Error('Enqueue failed');
  return resp.json();
}
