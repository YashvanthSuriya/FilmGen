// lib/styles.ts
export type StylePreset = {
  name: string;
  tags: string[];
  prompt: string;
  description?: string;
};

export const STYLES: StylePreset[] = [
  {
    name: "Ghost in the Shell",
    tags: ["cyberpunk", "city", "neon", "futuristic", "robot"],
    prompt:
      "anime style inspired by Ghost in the Shell, cyberpunk city, neon lights, futuristic atmosphere",
    description: "Cyberpunk neon cityscapes",
  },
  {
    name: "Studio Ghibli",
    tags: ["forest", "nature", "dreamy", "whimsical"],
    prompt:
      "soft watercolor anime style, lush forests, whimsical characters, warm dreamy mood",
    description: "Whimsical, nature, watercolor vibes",
  },
  {
    name: "Makoto Shinkai",
    tags: ["sky", "sunset", "romantic", "emotional"],
    prompt:
      "anime style inspired by Makoto Shinkai, dramatic skies, glowing sunsets, emotional atmosphere",
    description: "Romantic lighting & skies",
  },
];
