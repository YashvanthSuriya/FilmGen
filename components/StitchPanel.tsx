'use client';
import { useState } from 'react';

export default function StitchPanel({ onStitch }:{ onStitch: ()=>Promise<string> }){
  const [url,setUrl] = useState<string|undefined>();
  const [busy,setBusy] = useState(false);
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold">Stitch & Export</div>
          <div className="text-sm text-white/70">MVP stitches images into a storyboard PNG as a placeholder for video.</div>
        </div>
        <button className="button" onClick={async ()=>{
          setBusy(true);
          try { const u = await onStitch(); setUrl(u); } finally { setBusy(false); }
        }}>{busy ? 'Stitching…' : 'Stitch Now'}</button>
      </div>
      {url && <div className="mt-3">
        <img src={url} className="rounded-xl max-h-96"/>
        <div className="mt-2 text-sm">
          <a download="stitched.png" href={url} className="underline">Download stitched.png</a>
        </div>
      </div>}
    </div>
  );
}
