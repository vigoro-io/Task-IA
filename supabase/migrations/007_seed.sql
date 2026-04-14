INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
)
VALUES
  (
    '7c7145d3-6fe5-4daf-95e9-57096674c56c',
    '00000000-0000-0000-0000-000000000000',
    'usuario_a@example.com',
    crypt('password123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Usuario A"}',
    now(), now(), 'authenticated', 'authenticated'
  ),
  (
    '9dc2eaa0-07c4-4f51-b6bb-ea1a11365581',
    '00000000-0000-0000-0000-000000000000',
    'usuario_b@example.com',
    crypt('password123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Usuario B"}',
    now(), now(), 'authenticated', 'authenticated'
  );

INSERT INTO public.tasks (user_id, title, description, priority, status)
VALUES
  ('7c7145d3-6fe5-4daf-95e9-57096674c56c', 'Configurar Supabase',    'Setup inicial del proyecto',  'high',   'pending'),
  ('7c7145d3-6fe5-4daf-95e9-57096674c56c', 'Crear componente Kanban','UI con drag and drop',        'high',   'in_progress'),
  ('7c7145d3-6fe5-4daf-95e9-57096674c56c', 'Implementar RAG',        'Chat con contexto de tareas', 'medium', 'pending'),
  ('9dc2eaa0-07c4-4f51-b6bb-ea1a11365581', 'Revisar documentacion',  'Leer docs de Next.js 15',     'low',    'pending'),
  ('9dc2eaa0-07c4-4f51-b6bb-ea1a11365581', 'Preparar presentacion',  'Demo final del curso',        'high',   'in_progress');
