"use client";

import { DndContext, DragOverlay, closestCorners } from "@dnd-kit/core";
import { Task, KANBAN_COLUMNS } from "@/types/tasks";
import { useMoveTask } from "@/hooks/use-move-task";
import { useTasksByStatus } from "@/hooks/use-tasks-by-status";
import { useKanbanDnd } from "@/hooks/use-kanban-dnd";
import { KanbanColumn } from "@/components/kanban-column";
import { TaskCard } from "@/components/task-card";
import { KanbanHeader } from "@/components/kanban-header";

interface KanbanBoardProps {
  initialTasks: Task[];
  userEmail: string;
}

export function KanbanBoard({ initialTasks, userEmail }: KanbanBoardProps) {
  const { tasks, moveTask, addTask } = useMoveTask(initialTasks);
  const tasksByStatus = useTasksByStatus(tasks);
  const { sensors, activeTask, handleDragStart, handleDragEnd } = useKanbanDnd(tasks, moveTask);

  const columnTasks: Record<"pending" | "in_progress" | "completed", Task[]> = {
    pending: tasksByStatus.todo,
    in_progress: tasksByStatus.in_progress,
    completed: tasksByStatus.done,
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <KanbanHeader userEmail={userEmail} onTaskCreated={addTask} />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {KANBAN_COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                id={col.status}
                label={col.label}
                tasks={columnTasks[col.status as keyof typeof columnTasks]}
              />
            ))}
          </div>
          <DragOverlay>
            {activeTask && (
              <div style={{ transform: "rotate(3deg)" }}>
                <TaskCard task={activeTask} isDragging />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
}
