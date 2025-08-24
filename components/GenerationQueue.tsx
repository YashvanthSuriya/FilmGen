'use client';
import { useEffect, useState } from 'react';

type Item = { id: string; type: 'image'|'video'; label: string; status: 'queued'|'running'|'done'|'failed' };

export default function GenerationQueue({ feed }:{ feed: (push:(i:Item)=>void)=>void }){
  const [items, setItems] = useState<Item[]>([]);
  useEffect(()=>{
    feed((i)=> setItems(prev => [i, ...prev].slice(0,20)));
  },[feed]);
  return (
    <div className="card">
      <div className="font-semibold mb-2">Queue</div>
      <ul className="space-y-2 text-sm">
        {items.map(it=> (
          <li key={it.id} className="flex justify-between bg-white/5 rounded-xl px-3 py-2">
            <span>{it.label}</span>
            <span className="text-white/70">{it.status}</span>
          </li>
        ))}
        {items.length===0 && <div className="text-white/60">No jobs yet.</div>}
      </ul>
    </div>
  );
}
