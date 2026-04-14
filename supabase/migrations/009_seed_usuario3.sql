-- Crear Usuario 3
INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud
)
VALUES
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    '00000000-0000-0000-0000-000000000000',
    'usuario3@test.com',
    crypt('password123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Usuario 3"}',
    now(), now(), 'authenticated', 'authenticated'
  )
ON CONFLICT (id) DO NOTHING;

-- Insertar 10 tareas de ejemplo para usuario3@test.com
INSERT INTO public.tasks (user_id, title, description, priority, status, position, due_date)
VALUES
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Diseñar mockups de la interfaz',
    'Crear wireframes y prototipos en Figma para las nuevas features del dashboard',
    'high',
    'in_progress',
    1,
    now() + interval '3 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Implementar autenticación con JWT',
    'Configurar middleware de protección de rutas y refresh tokens',
    'critical',
    'todo',
    2,
    now() + interval '2 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Escribir tests unitarios',
    'Aumentar cobertura de código a 80% con Jest y Testing Library',
    'medium',
    'todo',
    3,
    now() + interval '5 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Optimizar queries de base de datos',
    'Agregar índices y revisar N+1 queries en Supabase',
    'high',
    'todo',
    4,
    now() + interval '7 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Configurar CI/CD pipeline',
    'Setup de GitHub Actions para deploy automático a Vercel',
    'medium',
    'in_progress',
    5,
    now() + interval '4 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Refactorizar componente Dashboard',
    'Separar lógica de negocio y mejorar performance con React.memo',
    'low',
    'todo',
    6,
    now() + interval '10 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Documentar API REST',
    'Crear especificación OpenAPI/Swagger completa con ejemplos',
    'medium',
    'todo',
    7,
    now() + interval '6 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Implementar notificaciones en tiempo real',
    'Usar Supabase Realtime para updates automáticos del tablero',
    'high',
    'todo',
    8,
    now() + interval '8 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Migrar a TypeScript 5.0',
    'Actualizar tsconfig.json y resolver errores de tipo estrictos',
    'low',
    'done',
    9,
    now() - interval '2 days'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Code review del PR #45',
    'Revisar cambios de feature de exportación a PDF con jsPDF',
    'critical',
    'in_progress',
    10,
    now() + interval '1 day'
  );
