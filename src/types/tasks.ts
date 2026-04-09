export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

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
  { id: "pending", label: "Por hacer", status: "pending" as TaskStatus },
  { id: "in_progress", label: "En progreso", status: "in_progress" as TaskStatus },
  { id: "completed", label: "Terminado", status: "completed" as TaskStatus },
] as const;
