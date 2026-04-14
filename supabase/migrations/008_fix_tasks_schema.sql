DROP TABLE IF EXISTS public.task_embeddings CASCADE;
DROP TABLE IF EXISTS public.tasks CASCADE;
DROP TYPE IF EXISTS public.task_status;
DROP TYPE IF EXISTS public.task_priority;

CREATE TYPE public.task_status AS ENUM ('todo', 'in_progress', 'done', 'archived');
CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high', 'critical');

CREATE TABLE public.tasks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  status public.task_status DEFAULT 'todo' NOT NULL,
  priority public.task_priority DEFAULT 'medium' NOT NULL,
  position integer DEFAULT 0 NOT NULL,
  due_date timestamp with time zone,
  completed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX tasks_user_id_idx ON public.tasks (user_id);
CREATE INDEX tasks_status_idx ON public.tasks (status);
CREATE INDEX tasks_due_date_idx ON public.tasks (due_date);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tasks"
  ON public.tasks FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tasks"
  ON public.tasks FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks"
  ON public.tasks FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks"
  ON public.tasks FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

CREATE TABLE public.task_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  content TEXT NOT NULL,
  embedding halfvec(1024),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.task_embeddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see only their embeddings"
  ON public.task_embeddings FOR ALL
  USING ((SELECT auth.uid()) = user_id);

CREATE INDEX ON public.task_embeddings USING hnsw (embedding halfvec_cosine_ops);
