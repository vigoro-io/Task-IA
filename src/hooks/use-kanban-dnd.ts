"use client";

import { useState } from "react";
import {
  DragEndEvent,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Task, TaskStatus } from "@/types/tasks";

const VALID_STATUSES = new Set<string>(["pending", "in_progress", "completed", "cancelled"]);

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && VALID_STATUSES.has(value);
}

interface UseKanbanDndReturn {
  sensors: ReturnType<typeof useSensors>;
  activeTask: Task | null;
  handleDragStart: (event: DragStartEvent) => void;
  handleDragEnd: (event: DragEndEvent) => void;
}

export function useKanbanDnd(
  tasks: Task[],
  moveTask: (taskId: string, newStatus: TaskStatus) => Promise<void>
): UseKanbanDndReturn {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;

    // Si over.id es un TaskStatus válido (drop sobre columna), usarlo directamente
    if (isTaskStatus(over.id)) {
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.status !== over.id) {
        void moveTask(taskId, over.id);
      }
      return;
    }

    // Si over.id es el id de otra task (drop entre cards), usar el status de esa task
    const overTask = tasks.find((t) => t.id === over.id);
    if (!overTask) return;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (task.status !== overTask.status) {
      void moveTask(taskId, overTask.status);
    }
  }

  return { sensors, activeTask, handleDragStart, handleDragEnd };
}
