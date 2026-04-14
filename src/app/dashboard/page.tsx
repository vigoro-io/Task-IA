import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { KanbanBoard } from "@/components/kanban-board";
import { TaskChat } from "@/components/chat/task-chat";
import { Task } from "@/types/tasks";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching tasks:", error);
  }

  return (
    <>
      <KanbanBoard
        initialTasks={(tasks || []) as Task[]}
        userEmail={user.email!}
      />
      <TaskChat />
    </>
  );
}
