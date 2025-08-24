'use client';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-20 backdrop-blur border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white/10 grid place-items-center">🎬</div>
          <span className="font-semibold tracking-wide">AI Movie Studio</span>
        </div>
        <nav className="text-sm text-white/80 flex gap-4">
          <Link href="/" className="hover:text-white">
            Storyboard
          </Link>
          <Link href="/preview" className="hover:text-white">
            Preview
          </Link>
          <Link href="/storyFlow" className="hover:text-white">
            Story Flow
          </Link>
          <a href="https://example.com" target="_blank" className="hover:text-white">
            Docs
          </a>
        </nav>
      </div>
    </header>
  );
}
