-- Insertar 10 tareas para el usuario existente usuario3@test.com
-- Primero obtenemos el UUID del usuario desde auth.users usando su email
INSERT INTO public.tasks (user_id, title, description, priority, status, position, due_date)
SELECT
  u.id as user_id,
  t.title,
  t.description,
  t.priority::task_priority,
  t.status::task_status,
  t.position,
  t.due_date
FROM auth.users u,
(VALUES
  ('Diseñar mockups de la interfaz', 'Crear wireframes y prototipos en Figma para las nuevas features del dashboard', 'high', 'in_progress', 1, now() + interval '3 days'),
  ('Implementar autenticación con JWT', 'Configurar middleware de protección de rutas y refresh tokens', 'critical', 'todo', 2, now() + interval '2 days'),
  ('Escribir tests unitarios', 'Aumentar cobertura de código a 80% con Jest y Testing Library', 'medium', 'todo', 3, now() + interval '5 days'),
  ('Optimizar queries de base de datos', 'Agregar índices y revisar N+1 queries en Supabase', 'high', 'todo', 4, now() + interval '7 days'),
  ('Configurar CI/CD pipeline', 'Setup de GitHub Actions para deploy automático a Vercel', 'medium', 'in_progress', 5, now() + interval '4 days'),
  ('Refactorizar componente Dashboard', 'Separar lógica de negocio y mejorar performance con React.memo', 'low', 'todo', 6, now() + interval '10 days'),
  ('Documentar API REST', 'Crear especificación OpenAPI/Swagger completa con ejemplos', 'medium', 'todo', 7, now() + interval '6 days'),
  ('Implementar notificaciones en tiempo real', 'Usar Supabase Realtime para updates automáticos del tablero', 'high', 'todo', 8, now() + interval '8 days'),
  ('Migrar a TypeScript 5.0', 'Actualizar tsconfig.json y resolver errores de tipo estrictos', 'low', 'done', 9, now() - interval '2 days'),
  ('Code review del PR #45', 'Revisar cambios de feature de exportación a PDF con jsPDF', 'critical', 'in_progress', 10, now() + interval '1 day')
) AS t(title, description, priority, status, position, due_date)
WHERE u.email = 'usuario3@test.com';
