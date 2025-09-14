// lib/prompt-builder.ts
import { STYLES, StylePreset } from "./styles";

function tokenize(text: string): string[] {
  return text.toLowerCase().split(/\s+/).filter(Boolean);
}

export function suggestStyles(
  userInput: string,
  presets: StylePreset[] = STYLES,
  limit = 5
): StylePreset[] {
  const tokens = tokenize(userInput);
  if (tokens.length === 0) return presets.slice(0, limit);

  const scored = presets.map((p) => {
    let score = 0;
    for (const tag of p.tags) {
      if (tokens.includes(tag)) score += 5;
    }
    for (const t of tokens) {
      if (p.name.toLowerCase().includes(t)) score += 2;
    }
    return { p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.filter((s) => s.score > 0).map((s) => s.p).slice(0, limit);
}

export function buildPrompt(
  userInput: string,
  style?: StylePreset | null
): { prompt: string; negativePrompt: string } {
  const stylePrompt = style ? style.prompt : "anime style, detailed";
  const prompt = [userInput, stylePrompt, "cinematic, masterpiece, 4k"].join(", ");
  const negativePrompt =
    "low quality, blurry, deformed, watermark, text, oversaturated";
  return { prompt, negativePrompt };
}
