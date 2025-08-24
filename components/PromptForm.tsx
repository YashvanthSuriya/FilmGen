'use client';
import { useState } from 'react';

export default function PromptForm({ onCreateStyle }: { onCreateStyle: (fileUrl?: string, prompt?: string)=>void }) {
  const [prompt, setPrompt] = useState('');
  const [fileUrl, setFileUrl] = useState<string|undefined>();
  return (
    <div className="card">
      <h3 className="font-semibold mb-2">1) Set style reference</h3>
      <p className="text-sm text-white/70 mb-3">Upload an image or enter a prompt to establish the visual style for Scene 1.</p>
      <div className="flex flex-col md:flex-row gap-3">
        <input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="e.g. Retro sci-fi neon city at dusk" className="w-full bg-white/5 rounded-xl px-3 py-2 outline-none"/>
        <input type="file" accept="image/*" onChange={(e)=>{
          const f = e.target.files?.[0];
          if (!f) return;
          const url = URL.createObjectURL(f);
          setFileUrl(url);
        }} className="text-sm"/>
        <button className="button" onClick={()=>onCreateStyle(fileUrl, prompt)}>Use as Style</button>
      </div>
      {fileUrl && <div className="mt-3"><img src={fileUrl} className="rounded-xl max-h-48"/></div>}
    </div>
  );
}
