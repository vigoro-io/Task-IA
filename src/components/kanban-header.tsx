"use client";

import { CreateTaskDialog } from "@/components/create-task-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Task } from "@/types/tasks";

interface KanbanHeaderProps {
  userEmail: string;
  onTaskCreated: (task: Task) => void;
}

export function KanbanHeader({ userEmail, onTaskCreated }: KanbanHeaderProps) {
  return (
    <header className="border-b border-gray-200 dark:border-white/10 bg-white dark:bg-transparent px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="2" y="2" width="11" height="11" rx="2.5" className="fill-gray-300 dark:fill-white/15" />
            <rect x="15" y="2" width="11" height="11" rx="2.5" className="fill-gray-500 dark:fill-white/40" />
            <rect x="2" y="15" width="11" height="11" rx="2.5" className="fill-gray-500 dark:fill-white/40" />
            <rect x="15" y="15" width="11" height="11" rx="2.5" className="fill-gray-300 dark:fill-white/15" />
          </svg>
          <span className="text-gray-900 dark:text-white font-semibold text-lg tracking-tight">TaskFlow AI</span>
        </div>
        <div className="flex items-center gap-4">
          <CreateTaskDialog onTaskCreated={onTaskCreated} />
          <ThemeToggle />
          <span className="text-gray-500 dark:text-white/60 text-sm">{userEmail}</span>
        </div>
      </div>
    </header>
  );
}
