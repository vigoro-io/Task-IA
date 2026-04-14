/**
 * Helper functions for embedding task content
 */

import { generateEmbedding } from "./embeddings";

interface TaskContent {
  title: string;
  description?: string | null;
}

/**
 * Format task content for embedding
 * @param task - Task with title and optional description
 * @returns Formatted string: "title | description" or just "title"
 */
export function formatTaskContent(task: TaskContent): string {
  if (task.description && task.description.trim()) {
    return `${task.title} | ${task.description}`;
  }
  return task.title;
}

/**
 * Generate embedding for a task
 * @param task - Task with title and optional description
 * @param options - Optional configuration
 * @returns 1024-dimensional float array
 */
export async function embedTask(
  task: TaskContent,
  options?: {
    inputType?: "document" | "query";
  }
): Promise<number[]> {
  const content = formatTaskContent(task);
  const inputType = options?.inputType || "document";
  return generateEmbedding(content, inputType);
}
