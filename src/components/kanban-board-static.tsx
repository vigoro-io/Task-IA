import { Task, KANBAN_COLUMNS } from "@/types/tasks";
import { TaskCard } from "@/components/task-card";

interface KanbanBoardStaticProps {
  tasks: Task[];
  userEmail: string;
}

export function KanbanBoardStatic({ tasks, userEmail }: KanbanBoardStaticProps) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0f0f1a" }}>
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <TaskFlowIcon />
            <span className="text-white font-semibold text-lg tracking-tight">
              TaskFlow AI
            </span>
          </div>

          {/* Right side: button + email */}
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors">
              <span className="text-base leading-none">+</span>
              Nueva Tarea
            </button>
            <span className="text-white/60 text-sm">{userEmail}</span>
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="max-w-6xl mx-auto px-6 py-8 relative">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {KANBAN_COLUMNS.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col.status);
            const isCompleted = col.status === "completed";

            return (
              <div
                key={col.id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-3 shadow-sm"
              >
                {/* Column header */}
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-white font-bold text-lg">{col.label}</h2>
                  <span className="bg-white/10 text-white/70 text-xs font-bold px-2.5 py-0.5 rounded-full border border-white/10">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Cards */}
                {columnTasks.map((task) => (
                  <TaskCard key={task.id} task={task} showCheck={isCompleted} />
                ))}

                {columnTasks.length === 0 && (
                  <p className="text-white/20 text-sm text-center py-6">Sin tareas</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Decorative sparkle */}
        <div className="absolute bottom-4 right-6 text-white/20 pointer-events-none">
          <SparkleIcon />
        </div>
      </main>
    </div>
  );
}

function TaskFlowIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="2" y="2" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.15" />
      <rect x="15" y="2" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.4" />
      <rect x="2" y="15" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.4" />
      <rect x="15" y="15" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.15" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z" />
    </svg>
  );
}
