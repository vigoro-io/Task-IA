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
      {/* Column header */}
      <div className="flex items-center gap-2">
        <h2 className="text-gray-900 dark:text-white font-bold text-lg">{label}</h2>
        <span className="bg-gray-200 dark:bg-white/10 text-gray-600 dark:text-white/70 text-xs font-bold px-2.5 py-0.5 rounded-full border border-gray-300 dark:border-white/10">
          {tasks.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={`flex flex-col gap-3 min-h-96 rounded-xl border p-4 transition-colors duration-200 ${
          isOver
            ? "border-blue-500/50 bg-blue-500/5"
            : "border-gray-200 dark:border-white/10 bg-white dark:bg-white/5"
        }`}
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
          <p className="text-gray-300 dark:text-white/20 text-sm text-center my-auto">Suelta aquí</p>
        )}
      </div>
    </div>
  );
}
