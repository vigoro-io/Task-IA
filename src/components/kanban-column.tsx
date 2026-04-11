"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Task, TaskStatus } from "@/types/tasks";
import { SortableTaskCard } from "@/components/sortable-task-card";

interface KanbanColumnProps {
  id: TaskStatus;
  label: string;
  tasks: Task[];
}

export function KanbanColumn({ id, label, tasks }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2
          style={{
            color: "var(--foreground)",
            fontWeight: 700,
            fontSize: "16px"
          }}
        >
          {label}
        </h2>
        <span
          style={{
            background: "var(--card)",
            color: "var(--muted)",
            borderRadius: "var(--radius-badge)",
            fontSize: "12px",
            fontWeight: 600,
            padding: "2px 10px"
          }}
        >
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex flex-col gap-3 min-h-96 p-4 transition-all duration-200"
        style={{
          borderRadius: "var(--radius-column)",
          border: isOver ? "2px solid var(--accent)" : "1px solid transparent",
          background: isOver ? "var(--accent)" : "var(--column)",
          backdropFilter: "var(--column-backdrop)",
          WebkitBackdropFilter: "var(--column-backdrop)",
          opacity: isOver ? 0.85 : 1
        }}
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              showCheck={id === "completed"}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <p
            className="text-center my-auto"
            style={{
              color: "var(--muted)",
              fontSize: "13px",
              opacity: 0.7
            }}
          >
            Suelta aquí
          </p>
        )}
      </div>
    </div>
  );
}
