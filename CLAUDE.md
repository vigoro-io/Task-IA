# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## TaskFlow AI

An AI-powered task management app with semantic search and chat capabilities. Built with Next.js 15, Supabase, and Claude API.

### Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Backend:** Supabase (PostgreSQL + Auth + pgvector)
- **AI:** Anthropic Claude API (Sonnet 4.5), Voyage AI embeddings (voyage-3.5, 1024-dimensional)
- **Components:** Radix UI primitives, dnd-kit for drag-and-drop Kanban

### Commands

```bash
npm run dev      # Dev server with Turbopack at http://localhost:3000
npm run build    # Production build with Turbopack
npm start        # Serve production build
npm run lint     # Run ESLint

# Run seed/migration scripts
npx tsx src/scripts/embed-all-tasks.ts
```

### Environment Variables

Required in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
VOYAGE_API_KEY=<voyage-api-key>
ANTROPHIC_API_KEY=<anthropic-api-key>
```

**Note:** The Anthropic key is intentionally misspelled as `ANTROPHIC_API_KEY` in the codebase (see src/actions/chat.ts:121).

### Architecture

#### Next.js App Router Structure

- Server Components by default
- Server Actions in `src/actions/` for all mutations and AI operations
- Middleware handles auth session refresh on every request
- `@/*` path alias maps to `src/*`

#### Supabase Client Patterns

| File | Context | Usage |
|------|---------|-------|
| `src/lib/supabase/server.ts` | Server Components, Route Handlers, Server Actions | Import `createClient()` - async function |
| `src/lib/supabase/client.ts` | Client Components (`"use client"`) | Import `createClient()` - sync function |

**CRITICAL:** The middleware (`src/middleware.ts`) contains `await supabase.auth.getUser()` at line 38. This call MUST remain; removing it breaks session management and causes random logouts. Never run code between `createServerClient` and `supabase.auth.getUser()` (see comment at src/middleware.ts:32-34).

#### Database Schema

| Table | Key Columns | Notes |
|-------|-------------|-------|
| `profiles` | id (uuid → auth.users), email, full_name, avatar_url | Auto-created via trigger on signup |
| `tasks` | id, user_id (→ profiles), title, description, status, priority, position, due_date | status: todo/in_progress/done/archived; priority: low/medium/high/critical |
| `task_embeddings` | id, task_id (→ tasks), user_id, content, embedding (halfvec(1024)) | Voyage AI embeddings with HNSW index |

**RLS:** Enabled on all tables. Policies use `auth.uid()` to enforce user isolation. The `match_task_embeddings()` function enforces RLS via `WHERE te.user_id = auth.uid()`.

**Task Enums:**
- Status: `todo` (default), `in_progress`, `done`, `archived`
- Priority: `low`, `medium` (default), `high`, `critical`
- Kanban columns map to: todo → "Por hacer", in_progress → "En progreso", done → "Terminado"

#### AI & Embeddings Flow

1. **Task Creation/Update** (src/actions/tasks.ts):
   - When title or description changes, generate embedding via `embedTask()`
   - Store in `task_embeddings` table with formatted content
   - Uses Voyage AI `voyage-3.5` model with `input_type: "document"`

2. **Semantic Search** (src/actions/search.ts):
   - User query → `generateEmbedding(query, "query")` via Voyage AI
   - Call Supabase RPC `match_task_embeddings(query_embedding, match_threshold, match_count)`
   - Returns tasks sorted by cosine similarity (halfvec_cosine_ops)

3. **RAG Chat** (src/actions/chat.ts):
   - Search for relevant tasks using semantic search
   - Format task context and build system prompt
   - Call Claude API (Sonnet 4.5) with context + user message
   - Returns AI response based on user's tasks

#### Key Files

**Server Actions:**
- `src/actions/tasks.ts` — CRUD operations (createTask, updateTask, updateTaskStatus) with automatic embedding generation on title/description changes
- `src/actions/chat.ts` — RAG chat with Claude (searches tasks, builds context, calls Anthropic API)
- `src/actions/search.ts` — Semantic task search via pgvector (calls match_task_embeddings RPC)

**Libraries:**
- `src/lib/embeddings.ts` — Voyage AI client (batch support up to 128 texts)
- `src/lib/embed-task.ts` — Task-specific embedding helpers
- `src/lib/supabase/` — Supabase client factories

**Components:**
- `src/components/kanban-board.tsx` — Main Kanban view (client component, uses dnd-kit)
- `src/components/kanban-column.tsx` — Individual Kanban column with droppable area
- `src/components/task-card.tsx` — Task card with priority badges and metadata
- `src/components/chat/task-chat.tsx` — Floating AI chat button and dialog (Spanish UI)
- `src/components/create-task-dialog.tsx` — Task creation dialog with form validation
- `src/components/theme-toggle.tsx` — Dark/light mode toggle with next-themes
- `src/components/ui/` — Radix UI primitives (dialog, button, select, input, label)

**Database:**
- `supabase/migrations/` — Schema migrations (profiles, tasks, RLS, embeddings, vector extension)
  - `001_profiles.sql` — Creates profiles table with trigger
  - `002_tasks.sql` — Initial tasks table (superseded by migration 008)
  - `003_rls.sql` — Row Level Security policies
  - `004_enable_vector.sql` — Enables pgvector extension
  - `005_task_embeddings.sql` — Creates task_embeddings table
  - `006_match_embeddings.sql` — Creates match_task_embeddings() RPC function with cosine similarity
  - `007_seed.sql` — Dev seed data
  - `008_fix_tasks_schema.sql` — **Canonical schema** (drops/recreates tasks with enums: todo/in_progress/done/archived, adds position column)
  - `009_seed_usuario3.sql` — Additional seed data
  - `010_tasks_usuario3.sql` — Additional task seeds

### Development Notes

- TypeScript strict mode enabled
- Server Components by default; use `'use client'` only when needed
- All mutations via Server Actions with `'use server'` directive
- Use `revalidatePath()` in Server Actions to refresh cached data after mutations
- The `position` column in tasks table supports drag-and-drop ordering (integer)
- Vector search threshold defaults to 0.5 (configurable via `matchThreshold`)
- Embeddings are 1024-dimensional halfvec (float16 for storage efficiency)
- Spanish UI: error messages, labels, and chat interface are in Spanish
- CSS custom properties (CSS variables) in `src/app/globals.css` define theme colors for both light and dark modes

### Working with Migrations

Run migrations in order using Supabase CLI or dashboard. Migration 008 (`fix_tasks_schema.sql`) drops and recreates tasks/task_embeddings with updated enums (todo/in_progress/done/archived) and adds the `position` column for drag-and-drop.

**After schema changes:** Always run the seed script to regenerate embeddings:
```bash
npx tsx src/scripts/embed-all-tasks.ts
```

This script:
- Uses service role key (bypasses RLS)
- Fetches all tasks without embeddings
- Processes in batches of 128 (Voyage API limit)
- Generates embeddings and inserts into task_embeddings table
