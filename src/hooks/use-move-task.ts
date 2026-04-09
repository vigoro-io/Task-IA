"use client";

import { useState } from "react";
import { Task, TaskStatus } from "@/types/tasks";
import { updateTaskStatus } from "@/actions/tasks";

interface UseMoveTaskReturn {
  tasks: Task[];
  moveTask: (taskId: string, newStatus: TaskStatus) => Promise<void>;
  addTask: (task: Task) => void;
}

export function useMoveTask(initialTasks: Task[]): UseMoveTaskReturn {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  async function moveTask(taskId: string, newStatus: TaskStatus): Promise<void> {
    const previous = [...tasks];

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      const result = await updateTaskStatus(taskId, newStatus);
      if (!result.success) {
        setTasks(previous);
      }
    } catch {
      setTasks(previous);
    }
  }

  function addTask(task: Task): void {
    setTasks((prev) => [task, ...prev]);
  }

  return { tasks, moveTask, addTask };
}
