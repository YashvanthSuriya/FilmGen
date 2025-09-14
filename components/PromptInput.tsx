"use client";

import React, { useState } from "react";
import { STYLES, StylePreset } from "@/lib/styles";
import { FileText, Ban, Sparkles } from "lucide-react";

export interface PromptInputProps {
  sceneId: string; // ✅ UUID string
  onSubmit: (prompt: string, negativePrompt: string, style: StylePreset | null) => void;
}

export default function PromptInput({ sceneId, onSubmit }: PromptInputProps) {
  const [prompts, setPrompts] = useState({ prompt: "", negativePrompt: "" });
  const [selectedStyle, setSelectedStyle] = useState<StylePreset | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(prompts.prompt, prompts.negativePrompt, selectedStyle);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="card p-5 space-y-5 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">🎨 Prompt Builder</h2>
        <span className="text-xs px-2 py-1 rounded-full bg-white/10">Scene {sceneId}</span>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm text-white/70 mb-1">
          <FileText size={16} /> Positive Prompt
        </label>
        <textarea
          value={prompts.prompt}
          onChange={(e) => setPrompts({ ...prompts, prompt: e.target.value })}
          placeholder="Describe your scene..."
          className="w-full bg-white/5 rounded-xl p-3 outline-none min-h-[80px]"
        />
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm text-white/70 mb-1">
          <Ban size={16} /> Negative Prompt
        </label>
        <textarea
          value={prompts.negativePrompt}
          onChange={(e) => setPrompts({ ...prompts, negativePrompt: e.target.value })}
          placeholder="Things to avoid..."
          className="w-full bg-white/5 rounded-xl p-3 outline-none min-h-[80px]"
        />
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm text-white/70 mb-1">
          <Sparkles size={16} /> Style Preset
        </label>
        <select
          value={selectedStyle?.name || ""}
          onChange={(e) => {
            const preset = STYLES.find((s) => s.name === e.target.value) || null;
            setSelectedStyle(preset);
          }}
          className="w-full bg-white/5 rounded-xl p-3 outline-none"
        >
          <option value="">-- None --</option>
          {STYLES.map((preset) => (
            <option key={preset.name} value={preset.name}>
              {preset.name}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className="button w-full flex items-center justify-center gap-2">
        💾 Save Prompt
      </button>
    </form>
  );
}
