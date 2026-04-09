import { login, signup } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  return (
    <div
      className="min-h-screen flex items-center justify-center py-12 px-4"
      style={{ backgroundColor: "#0f0f1a" }}
    >
      <div className="w-full max-w-md space-y-6">
        {/* Logo + título */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2.5 mb-4">
            <TaskFlowIcon />
            <span className="text-white font-semibold text-xl tracking-tight">
              TaskFlow AI
            </span>
          </div>
          <h2 className="text-2xl font-bold text-white">Bienvenido de vuelta</h2>
          <p className="text-white/50 text-sm">Inicia sesión o crea tu cuenta</p>
        </div>

        {/* Alertas */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}
        {message && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg text-sm">
            {message}
          </div>
        )}

        {/* Card del formulario */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <form className="space-y-5">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-white/70 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="tu@email.com"
                  className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/25 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-colors text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-white/70 mb-1.5"
                >
                  Contraseña
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/25 focus:outline-none focus:border-white/30 focus:bg-white/8 transition-colors text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <button
                formAction={login}
                className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-green-500 hover:bg-green-600 transition-colors"
              >
                Iniciar sesión
              </button>
              <button
                formAction={signup}
                className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold text-white/70 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                Crear cuenta
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function TaskFlowIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="2" y="2" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.15" />
      <rect x="15" y="2" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.4" />
      <rect x="2" y="15" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.4" />
      <rect x="15" y="15" width="11" height="11" rx="2.5" fill="white" fillOpacity="0.15" />
    </svg>
  );
}
