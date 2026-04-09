-- Create task status enum
create type public.task_status as enum ('pending', 'in_progress', 'completed', 'cancelled');

-- Create task priority enum
create type public.task_priority as enum ('low', 'medium', 'high', 'urgent');

-- Create tasks table
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  status public.task_status default 'pending' not null,
  priority public.task_priority default 'medium' not null,
  due_date timestamp with time zone,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes
create index tasks_user_id_idx on public.tasks (user_id);
create index tasks_status_idx on public.tasks (status);
create index tasks_due_date_idx on public.tasks (due_date);

-- Enable RLS
alter table public.tasks enable row level security;

-- Trigger for updated_at
create trigger tasks_updated_at
  before update on public.tasks
  for each row execute procedure public.handle_updated_at();
