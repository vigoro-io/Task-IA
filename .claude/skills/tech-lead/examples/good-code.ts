/**
 * GOOD CODE - SOLID Principles Applied
 * Refactored version with proper separation of concerns and DI
 */

"use client";

import { useState, useEffect } from "react";

// ============================================
// ✅ SOLID FIX: Dependency Inversion Principle
// Define abstractions (interfaces) instead of depending on concrete implementations
// ============================================

export interface IAuthRepository {
  getCurrentUser(): Promise<User>;
}

export interface ITaskRepository {
  getTasksByUserId(userId: string): Promise<Task[]>;
}

export interface IAnalyticsService {
  trackEvent(eventName: string, properties?: Record<string, any>): void;
}

export interface IExportService {
  exportToCSV(data: Task[], filename: string): void;
}

// ============================================
// Domain Types (proper TypeScript, no 'any')
// ============================================

export type TaskStatus = "todo" | "in_progress" | "done" | "archived";
export type TaskPriority = "low" | "medium" | "high" | "critical";

export interface User {
  id: string;
  email: string;
  role: "admin" | "user";
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  userId: string;
  dueDate?: string;
}

// ============================================
// ✅ SOLID FIX: Single Responsibility Principle
// Separate business logic into dedicated services
// ============================================

export class TaskValidator {
  static validateTask(task: Task): Task {
    return {
      ...task,
      title: task.title.length >= 3 ? task.title : "Untitled Task",
      priority: this.isValidPriority(task.priority) ? task.priority : "medium",
    };
  }

  private static isValidPriority(priority: TaskPriority): boolean {
    return ["low", "medium", "high", "critical"].includes(priority);
  }
}

export class TaskFilterService {
  static filterByUserRole(tasks: Task[], user: User): Task[] {
    if (user.role === "admin") {
      return tasks; // Admins see all
    }
    return tasks.filter((task) => task.status !== "archived");
  }
}

// ============================================
// ✅ SOLID FIX: Open/Closed Principle
// Use strategy pattern for extensible filtering
// ============================================

export interface TaskFilterStrategy {
  filter(tasks: Task[]): Task[];
}

export class AdminTaskFilter implements TaskFilterStrategy {
  filter(tasks: Task[]): Task[] {
    return tasks; // No filtering for admins
  }
}

export class UserTaskFilter implements TaskFilterStrategy {
  filter(tasks: Task[]): Task[] {
    return tasks.filter((task) => task.status !== "archived");
  }
}

export class TaskFilterContext {
  constructor(private strategy: TaskFilterStrategy) {}

  setStrategy(strategy: TaskFilterStrategy) {
    this.strategy = strategy;
  }

  applyFilter(tasks: Task[]): Task[] {
    return this.strategy.filter(tasks);
  }
}

// ============================================
// ✅ SOLID FIX: Interface Segregation Principle
// Small, focused interfaces instead of massive props
// ============================================

interface BaseTaskCardProps {
  id: string;
  title: string;
  status: TaskStatus;
}

interface InteractiveTaskCardProps extends BaseTaskCardProps {
  onEdit: () => void;
  onDelete: () => void;
}

interface DetailedTaskCardProps extends BaseTaskCardProps {
  description?: string;
  priority: TaskPriority;
  dueDate?: string;
}

// Simple component with minimal props
export function SimpleTaskCard({ id, title, status }: BaseTaskCardProps) {
  return (
    <div data-task-id={id}>
      {title} - {status}
    </div>
  );
}

// Interactive component only gets action props
export function InteractiveTaskCard({
  id,
  title,
  status,
  onEdit,
  onDelete
}: InteractiveTaskCardProps) {
  return (
    <div data-task-id={id}>
      <span>{title} - {status}</span>
      <button onClick={onEdit}>Edit</button>
      <button onClick={onDelete}>Delete</button>
    </div>
  );
}

// ============================================
// ✅ SOLID FIX: Custom hooks for data fetching
// Separate concern of data fetching from UI
// ============================================

export function useUserDashboard(
  authRepo: IAuthRepository,
  taskRepo: ITaskRepository
) {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const userData = await authRepo.getCurrentUser();
        setUser(userData);

        const tasksData = await taskRepo.getTasksByUserId(userData.id);

        // Apply business logic via services
        const filterStrategy = userData.role === "admin"
          ? new AdminTaskFilter()
          : new UserTaskFilter();
        const filterContext = new TaskFilterContext(filterStrategy);

        const filteredTasks = filterContext.applyFilter(tasksData);
        const validatedTasks = filteredTasks.map(TaskValidator.validateTask);

        setTasks(validatedTasks);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [authRepo, taskRepo]);

  return { user, tasks, loading, error };
}

// ============================================
// ✅ SOLID FIX: Component with Dependency Injection
// All dependencies injected via props
// ============================================

interface UserDashboardProps {
  authRepository: IAuthRepository;
  taskRepository: ITaskRepository;
  analyticsService: IAnalyticsService;
  exportService: IExportService;
}

export function UserDashboard({
  authRepository,
  taskRepository,
  analyticsService,
  exportService,
}: UserDashboardProps) {
  const { user, tasks, loading, error } = useUserDashboard(
    authRepository,
    taskRepository
  );

  useEffect(() => {
    if (user) {
      analyticsService.trackEvent("view_dashboard", { userId: user.id });
    }
  }, [user, analyticsService]);

  const handleExport = () => {
    exportService.exportToCSV(tasks, "tasks.csv");
    analyticsService.trackEvent("export_tasks");
  };

  const handleTaskClick = (taskId: string) => {
    analyticsService.trackEvent("task_clicked", { taskId });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user</div>;

  return (
    <div>
      <h1>Welcome, {user.email}</h1>

      {/* ✅ Polymorphism instead of conditional rendering */}
      <UserPanel user={user} />

      <button onClick={handleExport}>Export CSV</button>

      <div>
        {tasks.map((task) => (
          <SimpleTaskCard
            key={task.id}
            id={task.id}
            title={task.title}
            status={task.status}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// Example concrete implementations (adapters)
// ============================================

export class SupabaseAuthRepository implements IAuthRepository {
  constructor(private supabaseClient: any) {}

  async getCurrentUser(): Promise<User> {
    const { data, error } = await this.supabaseClient.auth.getUser();
    if (error) throw error;

    return {
      id: data.user.id,
      email: data.user.email,
      role: data.user.email?.includes("admin") ? "admin" : "user",
    };
  }
}

export class SupabaseTaskRepository implements ITaskRepository {
  constructor(private supabaseClient: any) {}

  async getTasksByUserId(userId: string): Promise<Task[]> {
    const { data, error } = await this.supabaseClient
      .from("tasks")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;
    return data;
  }
}

export class GoogleAnalyticsService implements IAnalyticsService {
  trackEvent(eventName: string, properties?: Record<string, any>): void {
    if (typeof window !== "undefined") {
      // @ts-ignore
      window.gtag?.("event", eventName, properties);
    }
  }
}

export class CSVExportService implements IExportService {
  exportToCSV(data: Task[], filename: string): void {
    const csv = data
      .map((t) => `${t.title},${t.status},${t.priority}`)
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}

// ============================================
// Usage Example with DI
// ============================================

function UserPanel({ user }: { user: User }) {
  return <div>{user.role === "admin" ? "Admin" : "User"}: {user.email}</div>;
}

/*
// In parent component or app setup:
const supabase = createClient();
const authRepo = new SupabaseAuthRepository(supabase);
const taskRepo = new SupabaseTaskRepository(supabase);
const analytics = new GoogleAnalyticsService();
const exporter = new CSVExportService();

<UserDashboard
  authRepository={authRepo}
  taskRepository={taskRepo}
  analyticsService={analytics}
  exportService={exporter}
/>

// Easy to swap implementations for testing:
const mockAuthRepo = new MockAuthRepository();
const mockTaskRepo = new MockTaskRepository();
*/
