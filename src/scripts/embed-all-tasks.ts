/**
 * One-time script to embed all existing tasks
 * Usage: npx tsx src/scripts/embed-all-tasks.ts
 */

import { createClient } from "@supabase/supabase-js";
import { generateEmbeddings } from "../lib/embeddings";
import { formatTaskContent } from "../lib/embed-task";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing required environment variables:");
  console.error("- NEXT_PUBLIC_SUPABASE_URL");
  console.error("- SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
}

async function embedAllTasks() {
  console.log("Starting batch embedding process...\n");

  try {
    // Fetch all tasks that don't have embeddings
    console.log("Fetching tasks without embeddings...");
    const { data: existingEmbeddings } = await supabase
      .from("task_embeddings")
      .select("task_id");

    const embeddedTaskIds = new Set(
      (existingEmbeddings || []).map((e) => e.task_id)
    );

    const { data: allTasks, error: fetchError } = await supabase
      .from("tasks")
      .select("id, user_id, title, description");

    if (fetchError) {
      throw new Error(`Failed to fetch tasks: ${fetchError.message}`);
    }

    if (!allTasks || allTasks.length === 0) {
      console.log("No tasks found in database.");
      return;
    }

    const tasksToEmbed = allTasks.filter(
      (task) => !embeddedTaskIds.has(task.id)
    );

    if (tasksToEmbed.length === 0) {
      console.log("All tasks already have embeddings. Nothing to do.");
      return;
    }

    console.log(`Found ${tasksToEmbed.length} tasks to embed.\n`);

    // Process in batches of 128 (Voyage API limit)
    const BATCH_SIZE = 128;
    let totalProcessed = 0;

    for (let i = 0; i < tasksToEmbed.length; i += BATCH_SIZE) {
      const batch = tasksToEmbed.slice(i, i + BATCH_SIZE);
      console.log(
        `Processing batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} tasks)...`
      );

      try {
        // Prepare content for embedding
        const contents = batch.map((task) => formatTaskContent(task));

        // Generate embeddings
        console.log("  Generating embeddings...");
        const embeddings = await generateEmbeddings(contents, "document");

        // Insert into task_embeddings
        console.log("  Inserting embeddings into database...");
        const embeddingsToInsert = batch.map((task, index) => ({
          task_id: task.id,
          user_id: task.user_id,
          content: contents[index],
          embedding: embeddings[index],
        }));

        const { error: insertError } = await supabase
          .from("task_embeddings")
          .insert(embeddingsToInsert);

        if (insertError) {
          console.error(`  Error inserting batch: ${insertError.message}`);
          continue;
        }

        totalProcessed += batch.length;
        console.log(
          `  Success! (${totalProcessed}/${tasksToEmbed.length} total)\n`
        );
      } catch (error) {
        console.error(
          `  Error processing batch:`,
          error instanceof Error ? error.message : error
        );
        console.log("  Skipping batch and continuing...\n");
      }
    }

    console.log("\n✅ Batch embedding process complete!");
    console.log(`Total tasks processed: ${totalProcessed}/${tasksToEmbed.length}`);
  } catch (error) {
    console.error("\n❌ Fatal error:", error);
    process.exit(1);
  }
}

// Run the script
embedAllTasks()
  .then(() => {
    console.log("\nExiting...");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Unhandled error:", error);
    process.exit(1);
  });
