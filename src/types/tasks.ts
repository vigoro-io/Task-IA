export type TaskStatus = "todo" | "in_progress" | "done" | "archived";
export type TaskPriority = "low" | "medium" | "high" | "critical";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  position?: number;
}

export const KANBAN_COLUMNS = [
  { id: "todo", label: "Por hacer", status: "todo" as TaskStatus },
  { id: "in_progress", label: "En progreso", status: "in_progress" as TaskStatus },
  { id: "done", label: "Terminado", status: "done" as TaskStatus },
] as const;
