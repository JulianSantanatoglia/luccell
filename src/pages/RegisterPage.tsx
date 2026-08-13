import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Lock, Mail, User, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { user, signUp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  if (user) return <Navigate to="/cuenta" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-success-500/10 text-success-500">
          <CheckCircle2 size={28} />
        </span>
        <h1 className="text-2xl font-bold text-ink-900">Revisá tu email</h1>
        <p className="max-w-sm text-sm text-ink-500">
          Te enviamos un enlace de confirmación a <span className="font-medium text-ink-800">{email}</span>. Confirmá tu cuenta para poder iniciar sesión.
        </p>
        <Link to="/login" className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500">
          Ir a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page flex justify-center py-16">
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-[24px] border border-ink-100 bg-white p-8"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <UserPlus size={20} />
        </span>
        <h1 className="mt-4 text-xl font-bold text-ink-900">Crear cuenta</h1>
        <p className="mt-1 text-sm text-ink-500">Guardá tus datos para comprar más rápido.</p>

        <div className="mt-6 space-y-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink-700">Nombre completo</span>
            <div className="flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2.5 focus-within:border-brand-400">
              <User size={16} className="text-ink-400" />
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full outline-none" />
            </div>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink-700">Email</span>
            <div className="flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2.5 focus-within:border-brand-400">
              <Mail size={16} className="text-ink-400" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full outline-none" />
            </div>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink-700">Contraseña</span>
            <div className="flex items-center gap-2 rounded-xl border border-ink-200 px-3 py-2.5 focus-within:border-brand-400">
              <Lock size={16} className="text-ink-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full outline-none"
              />
            </div>
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-accent-500">{error}</p>}

        <motion.button
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:opacity-60"
        >
          {loading ? "Creando cuenta..." : "Crear cuenta"}
        </motion.button>

        <p className="mt-5 text-center text-sm text-ink-500">
          ¿Ya tenés cuenta? <Link to="/login" className="font-medium text-brand-600 hover:text-brand-500">Iniciá sesión</Link>
        </p>
      </motion.form>
    </div>
  );
}
