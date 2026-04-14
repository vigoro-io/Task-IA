"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { embedTask, formatTaskContent } from "@/lib/embed-task";

export type TaskStatus = "todo" | "in_progress" | "done" | "archived";
export type TaskPriority = "low" | "medium" | "high" | "critical";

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
      status: input.status || "todo",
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

  // Generate and store embedding
  try {
    const embedding = await embedTask({
      title: data.title,
      description: data.description,
    });
    const content = formatTaskContent({
      title: data.title,
      description: data.description,
    });

    await supabase.from("task_embeddings").insert({
      task_id: data.id,
      user_id: user.id,
      content,
      embedding,
    });
  } catch (error) {
    // Log but don't fail task creation
    console.error("Failed to generate embedding:", error);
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

export interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string;
}

export interface UpdateTaskResult {
  success: boolean;
  data?: {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    due_date: string | null;
  };
  error?: string;
}

/**
 * Update a task and regenerate embedding if title/description changed
 */
export async function updateTask(
  input: UpdateTaskInput
): Promise<UpdateTaskResult> {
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

  // Fetch current task to check if title/description changed
  const { data: currentTask, error: fetchError } = await supabase
    .from("tasks")
    .select("title, description")
    .eq("id", input.id)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !currentTask) {
    return {
      success: false,
      error: "Tarea no encontrada.",
    };
  }

  // Update task
  const updateData: Record<string, unknown> = {};
  if (input.title !== undefined) updateData.title = input.title.trim();
  if (input.description !== undefined)
    updateData.description = input.description?.trim() || null;
  if (input.status !== undefined) updateData.status = input.status;
  if (input.priority !== undefined) updateData.priority = input.priority;
  if (input.due_date !== undefined) updateData.due_date = input.due_date;

  const { data, error } = await supabase
    .from("tasks")
    .update(updateData)
    .eq("id", input.id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    return {
      success: false,
      error: `Error al actualizar la tarea: ${error.message}`,
    };
  }

  // Check if title or description changed
  const titleChanged =
    input.title !== undefined && input.title !== currentTask.title;
  const descriptionChanged =
    input.description !== undefined &&
    input.description !== currentTask.description;

  if (titleChanged || descriptionChanged) {
    try {
      // Delete old embedding
      await supabase
        .from("task_embeddings")
        .delete()
        .eq("task_id", input.id)
        .eq("user_id", user.id);

      // Generate new embedding
      const embedding = await embedTask({
        title: data.title,
        description: data.description,
      });
      const content = formatTaskContent({
        title: data.title,
        description: data.description,
      });

      await supabase.from("task_embeddings").insert({
        task_id: data.id,
        user_id: user.id,
        content,
        embedding,
      });
    } catch (error) {
      // Log but don't fail task update
      console.error("Failed to update embedding:", error);
    }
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
    },
  };
}
