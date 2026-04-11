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
    <header
      className="px-6 py-4"
      style={{
        borderBottom: "1px solid var(--header-border)",
        background: "var(--header)",
        boxShadow: "var(--header-shadow)"
      }}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="2" y="2" width="11" height="11" rx="2.5" style={{ fill: "var(--accent)", opacity: 0.3 }} />
            <rect x="15" y="2" width="11" height="11" rx="2.5" style={{ fill: "var(--accent)", opacity: 0.6 }} />
            <rect x="2" y="15" width="11" height="11" rx="2.5" style={{ fill: "var(--accent)", opacity: 0.6 }} />
            <rect x="15" y="15" width="11" height="11" rx="2.5" style={{ fill: "var(--accent)", opacity: 0.3 }} />
          </svg>
          <span className="font-semibold text-lg tracking-tight" style={{ color: "var(--foreground)" }}>
            TaskFlow AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          <CreateTaskDialog onTaskCreated={onTaskCreated} />
          <ThemeToggle />
          <span className="text-sm" style={{ color: "var(--muted)" }}>{userEmail}</span>
        </div>
      </div>
    </header>
  );
}
