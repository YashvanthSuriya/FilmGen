# AI Movie Studio — UI Skeleton

This is a **Next.js 14 + Tailwind** skeleton with a working storyboard UI (client-side only). It lets you:
- Set a style reference (upload or prompt text)
- Edit ~5 scenes
- Simulate image generation
- Stitch generated images into a **downloadable storyboard PNG** (placeholder for video)

## Quickstart
```bash
pnpm i # or npm i / yarn
pnpm dev # or npm run dev
```

Open http://localhost:3000

## Notes
- No backend wired yet — this is just the UI skeleton with clean state management.
- The Stitch button builds a composite PNG in the browser as a stand-in for video stitching.
- You can integrate Supabase + Edge + queues later without changing the UI structure.
