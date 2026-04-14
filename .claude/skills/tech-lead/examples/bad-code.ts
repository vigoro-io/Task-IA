/**
 * BAD CODE - Multiple SOLID Violations
 * This file demonstrates common anti-patterns in Next.js/React/TypeScript
 */

// ❌ VIOLATION 1: Single Responsibility Principle
// This component does TOO MUCH: fetching, validation, UI rendering, business logic
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export function UserDashboard() {
  const [user, setUser] = useState<any>(null); // ❌ VIOLATION 4: Using 'any' type
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // ❌ VIOLATION 5: Dependency Inversion - Direct dependency on Supabase
    const supabase = createClient();

    async function loadData() {
      try {
        // Fetching user
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        setUser(userData.user);

        // Fetching tasks
        const { data: tasksData, error: tasksError } = await supabase
          .from("tasks")
          .select("*")
          .eq("user_id", userData.user?.id);

        if (tasksError) throw tasksError;

        // ❌ VIOLATION 2: Open/Closed Principle - Business logic hardcoded
        // If we need different filtering logic, we must modify this component
        const filteredTasks = tasksData?.filter((task) => {
          // Email-based business rules hardcoded here
          if (userData.user?.email?.includes("admin")) {
            return true; // Admins see all tasks
          }
          return task.status !== "archived";
        });

        // ❌ VIOLATION 1: SRP - Validation logic mixed with component
        const validatedTasks = filteredTasks?.map((task) => {
          if (!task.title || task.title.length < 3) {
            task.title = "Untitled Task";
          }
          if (task.priority && !["low", "medium", "high", "critical"].includes(task.priority)) {
            task.priority = "medium";
          }
          return task;
        });

        setTasks(validatedTasks || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // ❌ VIOLATION 1: SRP - Export logic in component
  const exportToCSV = () => {
    const csv = tasks.map(t => `${t.title},${t.status},${t.priority}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasks.csv";
    a.click();
  };

  // ❌ VIOLATION 1: SRP - Analytics logic in component
  const trackEvent = (eventName: string) => {
    if (typeof window !== "undefined") {
      // @ts-ignore
      window.gtag?.("event", eventName);
      console.log(`[Analytics] ${eventName}`);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Welcome, {user?.email}</h1>

      {/* ❌ VIOLATION 3: Liskov Substitution - Conditional rendering breaks expectations */}
      {user?.email?.includes("admin") ? (
        <AdminPanel user={user} /> // Different component type based on runtime data
      ) : (
        <UserPanel user={user} />
      )}

      <button onClick={exportToCSV}>Export CSV</button>
      <button onClick={() => trackEvent("view_dashboard")}>Track View</button>

      <div>
        {tasks.map((task) => (
          <div key={task.id} onClick={() => trackEvent("task_clicked")}>
            {task.title} - {task.status}
          </div>
        ))}
      </div>
    </div>
  );
}

// ❌ VIOLATION 3: Interface Segregation Principle
// Forcing components to implement props they don't need
interface MassiveTaskProps {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  assignee?: string;
  tags?: string[];
  comments?: any[];
  attachments?: any[];
  customFields?: Record<string, any>;
  onEdit?: () => void;
  onDelete?: () => void;
  onShare?: () => void;
  onDuplicate?: () => void;
  onArchive?: () => void;
  onExport?: () => void;
  analytics?: any;
  permissions?: any;
}

// Simple task card forced to accept all props
export function SimpleTaskCard(props: MassiveTaskProps) {
  // Only uses id, title, status - but must accept everything
  return (
    <div>
      {props.title} - {props.status}
    </div>
  );
}

// ❌ VIOLATION 5: Dependency Inversion Principle
// High-level module depends on low-level Supabase implementation
export class TaskService {
  async createTask(title: string, userId: string) {
    // Direct dependency on concrete Supabase client
    const supabase = createClient();

    const { data, error } = await supabase
      .from("tasks")
      .insert({ title, user_id: userId })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateTask(id: string, updates: any) {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

// Mock components for compilation
function AdminPanel({ user }: { user: any }) {
  return <div>Admin: {user.email}</div>;
}

function UserPanel({ user }: { user: any }) {
  return <div>User: {user.email}</div>;
}
