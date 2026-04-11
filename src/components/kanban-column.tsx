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
        <h2 className="font-bold text-lg" style={{ color: "var(--foreground)" }}>{label}</h2>
        <span
          className="text-xs font-bold px-2.5 py-0.5"
          style={{
            background: "var(--card)",
            color: "var(--muted)",
            borderRadius: "var(--radius-badge)"
          }}
        >
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex flex-col gap-3 min-h-96 p-4 transition-colors duration-200"
        style={{
          borderRadius: "var(--radius-column)",
          border: isOver ? "2px solid var(--accent)" : "none",
          background: isOver ? "var(--accent)" : "var(--column)",
          opacity: isOver ? 0.9 : 1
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
          <p className="text-sm text-center my-auto" style={{ color: "var(--muted)" }}>
            Suelta aquí
          </p>
        )}
      </div>
    </div>
  );
}
