"use server";

import { createClient } from "@/lib/supabase/server";
import { searchTasks } from "./search";
import Anthropic from "@anthropic-ai/sdk";

export interface ChatInput {
  message: string;
  matchThreshold?: number;
  matchCount?: number;
}

export interface ChatResult {
  success: boolean;
  response?: string;
  error?: string;
}

/**
 * RAG chat with Claude using task context
 * @param input - Chat message and search parameters
 * @returns Claude response
 */
export async function chat(input: ChatInput): Promise<ChatResult> {
  const supabase = await createClient();

  // Auth check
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

  // Input validation
  if (!input.message?.trim()) {
    return {
      success: false,
      error: "El mensaje no puede estar vacío.",
    };
  }

  try {
    // Search for relevant tasks
    const searchResult = await searchTasks({
      query: input.message,
      matchThreshold: input.matchThreshold ?? 0.5,
      matchCount: input.matchCount ?? 5,
    });

    if (!searchResult.success) {
      return {
        success: false,
        error: searchResult.error,
      };
    }

    // Fetch full task details
    const taskIds = searchResult.data?.map((item) => item.task_id) || [];
    let tasks: Array<{
      id: string;
      title: string;
      description: string | null;
      status: string;
      priority: string;
      due_date: string | null;
    }> = [];

    if (taskIds.length > 0) {
      const { data: tasksData, error: tasksError } = await supabase
        .from("tasks")
        .select("id, title, description, status, priority, due_date")
        .in("id", taskIds);

      if (tasksError) {
        return {
          success: false,
          error: `Error al obtener tareas: ${tasksError.message}`,
        };
      }

      tasks = tasksData || [];
    }

    // Format context
    let contextText = "";
    if (tasks.length > 0) {
      contextText = tasks
        .map((task, index) => {
          let taskText = `Tarea #${index + 1} (Prioridad: ${task.priority}, Estado: ${task.status}):\nTítulo: ${task.title}`;
          if (task.description) {
            taskText += `\nDescripción: ${task.description}`;
          }
          if (task.due_date) {
            taskText += `\nFecha de vencimiento: ${task.due_date}`;
          }
          return taskText;
        })
        .join("\n\n");
    } else {
      contextText = "No se encontraron tareas relevantes para esta consulta.";
    }

    // Build system prompt
    const systemPrompt = `Eres un asistente útil de gestión de tareas para TaskFlowAI.

El usuario tiene las siguientes tareas relevantes a su pregunta:

${contextText}

Responde basándote en sus tareas. Sé conciso y útil.
Referencia tareas específicas por título cuando respondas.
Si no hay tareas relevantes, ayuda al usuario de todas formas con su pregunta sobre gestión de tareas.`;

    // Initialize Anthropic client
    const apiKey = process.env.ANTROPHIC_API_KEY;
    if (!apiKey) {
      return {
        success: false,
        error: "API key de Anthropic no configurada.",
      };
    }

    const anthropic = new Anthropic({
      apiKey: apiKey,
    });

    // Get Claude response
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: "user",
          content: input.message,
        },
      ],
    });

    const textContent = response.content.find((block) => block.type === "text");
    const responseText =
      textContent && textContent.type === "text" ? textContent.text : "";

    return {
      success: true,
      response: responseText,
    };
  } catch (error) {
    if (error instanceof Error) {
      return {
        success: false,
        error: error.message,
      };
    }
    return {
      success: false,
      error: "Error desconocido en el chat.",
    };
  }
}
