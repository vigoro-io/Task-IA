"use client";

import { useState } from "react";
import { Task, TaskPriority } from "@/types/tasks";

const priorityLabel: Record<TaskPriority, string> = {
  low: "BAJA",
  medium: "MEDIA",
  high: "ALTA",
  critical: "CRÍTICA",
};

const priorityColors: Record<TaskPriority, string> = {
  low: "var(--priority-low)",
  medium: "var(--priority-medium)",
  high: "var(--priority-high)",
  critical: "var(--priority-critical)",
};

interface TaskCardProps {
  task: Task;
  showCheck?: boolean;
  isDragging?: boolean;
}

export function TaskCard({ task, showCheck = false, isDragging = false }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const isCritical = task.priority === "critical";

  return (
    <div
      className="p-5 flex flex-col gap-3"
      style={{
        background: "var(--card)",
        borderRadius: "var(--radius-card)",
        border: "var(--card-border)",
        boxShadow: isDragging ? "var(--card-shadow-drag)" : isHovered ? "var(--card-shadow-hover)" : "var(--card-shadow)",
        transform: isDragging ? "scale(1.03)" : isHovered ? "translateY(-2px)" : "none",
        transition: "all 150ms ease",
        opacity: isDragging ? 0.95 : 1,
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
      <p
        style={{
          color: "var(--foreground)",
          fontWeight: 600,
          fontSize: "14px",
          lineHeight: 1.4
        }}
      >
        {task.title}
      </p>
      <span
        className={isCritical ? "animate-pulse" : ""}
        style={{
          alignSelf: "flex-start",
          padding: "4px 10px",
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "white",
          background: priorityColors[task.priority],
          borderRadius: "var(--radius-badge)",
          boxShadow: isCritical ? `0 0 8px ${priorityColors[task.priority]}` : "none"
        }}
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
