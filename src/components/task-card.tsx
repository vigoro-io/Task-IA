import { Task, TaskPriority } from "@/types/tasks";

const priorityLabel: Record<TaskPriority, string> = {
  low: "BAJA",
  medium: "MEDIA",
  high: "ALTA",
  urgent: "URGENTE",
};

const priorityClass: Record<TaskPriority, string> = {
  low: "bg-green-500 text-white",
  medium: "bg-amber-500 text-white",
  high: "bg-orange-500 text-white",
  urgent: "bg-red-600 text-white ring-2 ring-red-400 ring-offset-1 ring-offset-transparent animate-pulse",
};

interface TaskCardProps {
  task: Task;
  showCheck?: boolean;
  isDragging?: boolean;
}

export function TaskCard({ task, showCheck = false, isDragging = false }: TaskCardProps) {
  return (
    <div
      className={`bg-gray-50 dark:bg-white/[0.04] border rounded-xl p-5 flex flex-col gap-3 transition-colors ${
        isDragging
          ? "border-gray-400 dark:border-white/40 shadow-lg opacity-80"
          : "border-gray-200 dark:border-white/10 hover:border-gray-300 dark:hover:border-white/20"
      }`}
    >
      <div className="flex items-start justify-between">
        {/* Drag handle (decorative) */}
        <DragHandle />
        {showCheck && (
          <svg
            className="w-4 h-4 text-gray-400 dark:text-white/60 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        )}
      </div>
      <p className="text-gray-900 dark:text-white font-medium text-base leading-snug">{task.title}</p>
      <span
        className={`self-start px-3 py-1 rounded-full text-xs font-bold tracking-wide ${priorityClass[task.priority]}`}
      >
        {priorityLabel[task.priority]}
      </span>
    </div>
  );
}

function DragHandle() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      className="text-gray-300 dark:text-white/30"
      fill="currentColor"
    >
      <circle cx="3" cy="2" r="1.2" />
      <circle cx="7" cy="2" r="1.2" />
      <circle cx="3" cy="6" r="1.2" />
      <circle cx="7" cy="6" r="1.2" />
      <circle cx="3" cy="10" r="1.2" />
      <circle cx="7" cy="10" r="1.2" />
    </svg>
  );
}
