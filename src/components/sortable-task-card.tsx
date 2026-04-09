"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task } from "@/types/tasks";
import { TaskCard } from "@/components/task-card";

interface SortableTaskCardProps {
  task: Task;
  showCheck?: boolean;
}

export function SortableTaskCard({ task, showCheck = false }: SortableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} showCheck={showCheck} isDragging={isDragging} />
    </div>
  );
}
