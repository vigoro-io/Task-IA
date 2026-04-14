"use server";

import { createClient } from "@/lib/supabase/server";
import { generateEmbedding } from "@/lib/embeddings";

export interface SearchTasksInput {
  query: string;
  matchThreshold?: number;
  matchCount?: number;
}

export interface SearchTasksResult {
  success: boolean;
  data?: Array<{
    task_id: string;
    content: string;
    similarity: number;
  }>;
  error?: string;
}

/**
 * Search tasks using semantic similarity
 * @param input - Search parameters
 * @returns Matching tasks with similarity scores
 */
export async function searchTasks(
  input: SearchTasksInput
): Promise<SearchTasksResult> {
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
  if (!input.query?.trim()) {
    return {
      success: false,
      error: "La consulta no puede estar vacía.",
    };
  }

  const matchThreshold = input.matchThreshold ?? 0.5;
  const matchCount = Math.min(input.matchCount ?? 5, 10);

  try {
    // Generate query embedding
    const queryEmbedding = await generateEmbedding(input.query, "query");

    // Call Supabase RPC function for vector search
    const { data, error } = await supabase.rpc("match_task_embeddings", {
      query_embedding: queryEmbedding,
      match_threshold: matchThreshold,
      match_count: matchCount,
    });

    if (error) {
      return {
        success: false,
        error: `Error en la búsqueda: ${error.message}`,
      };
    }

    return {
      success: true,
      data: data || [],
    };
  } catch (error) {
    if (error instanceof Error) {
      return {
        success: false,
        error: `Error al generar embedding: ${error.message}`,
      };
    }
    return {
      success: false,
      error: "Error desconocido en la búsqueda.",
    };
  }
}
