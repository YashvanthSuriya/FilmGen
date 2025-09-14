'use client';

import { motion } from 'framer-motion';
import { PlusCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Storyboard } from '@/lib/types';

export default function ProjectSidebar({
  projects,
  currentProjectId,
  collapsed,
  onSelect,
  onCreate,
  onToggle,
}: {
  projects: Storyboard[];
  currentProjectId: string | null;
  collapsed: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onToggle: () => void;
}) {
  // width animation values
  const expandedWidth = 280;
  const collapsedWidth = 72;

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? collapsedWidth : expandedWidth }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="h-screen bg-white/5 border-r border-white/10 flex flex-col"
      style={{ minWidth: collapsed ? collapsedWidth : expandedWidth }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-500 grid place-items-center text-white font-bold">
            🎬
          </div>
          {!collapsed && <div className="text-sm font-semibold">My Projects</div>}
        </div>

        <button
          onClick={onToggle}
          title={collapsed ? 'Open sidebar' : 'Collapse sidebar'}
          className="p-1 rounded hover:bg-white/5"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto py-2">
        {projects.map((p) => {
          const active = currentProjectId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onSelect(p.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 text-left ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'hover:bg-white/5 text-white/80'
              }`}
              title={p.title}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-semibold ${active ? 'bg-white/10' : 'bg-white/3'}`}>
                {p.title?.charAt(0)?.toUpperCase() || 'P'}
              </div>

              {/* Title (hidden when collapsed) */}
              <div className="flex-1 min-w-0">
                {!collapsed && (
                  <div className="truncate text-sm font-medium">{p.title || 'Untitled'}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer: New project */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={onCreate}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20"
        >
          <PlusCircle size={16} />
          {!collapsed && <span>Create Project</span>}
        </button>
      </div>
    </motion.aside>
  );
}
