"use client";

import { useState } from "react";
import { Task, TaskPriority } from "@/types/tasks";

const priorityLabel: Record<TaskPriority, string> = {
  low: "BAJA",
  medium: "MEDIA",
  high: "ALTA",
  urgent: "URGENTE",
};

const priorityClass: Record<TaskPriority, string> = {
  low: "bg-green-500 text-white",
  medium: "bg-amber-500 text-white",
  high: "bg-orange-500 text-white",
  urgent: "bg-red-600 text-white ring-2 ring-red-400 animate-pulse",
};

interface TaskCardProps {
  task: Task;
  showCheck?: boolean;
  isDragging?: boolean;
}

export function TaskCard({ task, showCheck = false, isDragging = false }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="p-5 flex flex-col gap-3"
      style={{
        background: "var(--card)",
        borderRadius: "var(--radius-card)",
        border: "var(--card-border)",
        boxShadow: isDragging || isHovered ? "var(--card-shadow-hover)" : "var(--card-shadow)",
        transform: isHovered && !isDragging ? "translateY(-2px)" : "none",
        transition: "all 150ms ease",
        opacity: isDragging ? 0.9 : 1,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start justify-between">
        <DragHandle />
        {showCheck && (
          <svg
            className="w-4 h-4 shrink-0"
            style={{ color: "var(--accent)" }}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        )}
      </div>
      <p className="font-medium text-base leading-snug" style={{ color: "var(--foreground)" }}>
        {task.title}
      </p>
      <span
        className={`self-start px-3 py-1 text-xs font-bold tracking-wide ${priorityClass[task.priority]}`}
        style={{ borderRadius: "var(--radius-badge)" }}
      >
        {priorityLabel[task.priority]}
      </span>
    </div>
  );
}

function DragHandle() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      style={{ color: "var(--muted)" }}
      fill="currentColor"
    >
      <circle cx="3" cy="2" r="1.2" />
      <circle cx="7" cy="2" r="1.2" />
      <circle cx="3" cy="6" r="1.2" />
      <circle cx="7" cy="6" r="1.2" />
      <circle cx="3" cy="10" r="1.2" />
      <circle cx="7" cy="10" r="1.2" />
    </svg>
  );
}
