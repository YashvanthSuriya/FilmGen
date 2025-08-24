// components/StoryboardCard.tsx
"use client";

import React from "react";

interface StoryboardCardProps {
  id: number;
  title: string;
  content: string;
}

export default function StoryboardCard({ id, title, content }: StoryboardCardProps) {
  return (
    <div className="border rounded-xl p-4 shadow hover:shadow-md transition bg-white">
      <h2 className="text-lg font-bold mb-2">{title}</h2>
      <p className="text-gray-700">{content}</p>
    </div>
  );
}
