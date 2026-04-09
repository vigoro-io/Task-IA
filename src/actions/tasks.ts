"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string;
}

export interface CreateTaskResult {
  success: boolean;
  data?: {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    due_date: string | null;
    created_at: string;
  };
  error?: string;
}

export async function createTask(
  input: CreateTaskInput
): Promise<CreateTaskResult> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "No autenticado. Por favor inicia sesión.",
    };
  }

  if (!input.title?.trim()) {
    return {
      success: false,
      error: "El título es requerido.",
    };
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      user_id: user.id,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      status: input.status || "pending",
      priority: input.priority || "medium",
      due_date: input.due_date || null,
    })
    .select()
    .single();

  if (error) {
    return {
      success: false,
      error: `Error al crear la tarea: ${error.message}`,
    };
  }

  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return {
    success: true,
    data: {
      id: data.id,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      due_date: data.due_date,
      created_at: data.created_at,
    },
  };
}

export async function updateTaskStatus(
  taskId: string,
  newStatus: TaskStatus
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "No autenticado." };
  }

  const { error } = await supabase
    .from("tasks")
    .update({ status: newStatus })
    .eq("id", taskId)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
