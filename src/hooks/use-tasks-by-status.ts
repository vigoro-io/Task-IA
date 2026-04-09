import { useMemo } from "react";
import { Task } from "@/types/tasks";

interface TasksByStatus {
  todo: Task[];
  in_progress: Task[];
  done: Task[];
}

export function useTasksByStatus(tasks: Task[]): TasksByStatus {
  return useMemo(() => {
    const byPosition = (a: Task, b: Task) =>
      (a.position ?? 0) - (b.position ?? 0);

    return {
      todo: tasks.filter((t) => t.status === "pending").sort(byPosition),
      in_progress: tasks.filter((t) => t.status === "in_progress").sort(byPosition),
      done: tasks.filter((t) => t.status === "completed").sort(byPosition),
    };
  }, [tasks]);
}
