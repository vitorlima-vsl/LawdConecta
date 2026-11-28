import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { LawdGlobeIcon } from '../brand/LawdLogo';

interface AdminLoginProps {
  readonly onAuthenticate: (
    username: string,
    password: string
  ) => { authenticated: boolean; error?: string };
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onAuthenticate }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAuthenticate(username, password);
    if (!res.authenticated) {
      setError(res.error ?? 'Credenciais inválidas.');
    } else {
      setError(null);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-md mx-auto pt-4 sm:pt-8"
    >
      <div className="lawd-card lawd-card-active rounded-3xl p-6 sm:p-7 space-y-6">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mx-auto" style={{ backgroundColor: 'var(--superficie)', border: '1px solid var(--linha)' }}>
            <LawdGlobeIcon className="w-10 h-10" />
          </div>
          <div>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--acento)',
              }}
            >
              <Lock className="w-3 h-3" />
              Área Restrita • Equipe LAWD
            </span>
            <h1 className="font-display font-semibold text-2xl mt-2">
              Painel do Stand
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--suave)' }}>
              Acompanhe respostas em tempo real, métricas do público e exporte
              os dados do Café com Case À MESA.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-user"
              className="block font-tech text-xs font-semibold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--suave)' }}
            >
              Login
            </label>
            <input
              id="admin-user"
              type="text"
              autoComplete="username"
              autoFocus
              required
              placeholder="Digite o login"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(null);
              }}
              className="w-full min-h-[48px] px-4 rounded-xl text-base outline-none"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--fg)',
                border: '1.5px solid var(--linha)',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="admin-pass"
              className="block font-tech text-xs font-semibold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--suave)' }}
            >
              Senha
            </label>
            <div className="relative">
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                placeholder="Digite a senha"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className="w-full min-h-[48px] pl-4 pr-12 rounded-xl text-base outline-none"
                style={{
                  backgroundColor: 'var(--superficie)',
                  color: 'var(--fg)',
                  border: '1.5px solid var(--linha)',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg inline-flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--suave)' }}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl px-3.5 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'rgba(225, 29, 72, 0.12)',
                color: 'var(--danger)',
                border: '1px solid rgba(225, 29, 72, 0.35)',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[50px] px-5 rounded-xl font-display font-semibold text-base text-white inline-flex items-center justify-center gap-2 transition-all active:translate-y-[1px] cursor-pointer shadow-md"
            style={{
              background:
                'linear-gradient(135deg, var(--acento) 0%, var(--acento-vivo) 100%)',
            }}
          >
            <ShieldCheck className="w-4 h-4" />
            Entrar no Painel
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </motion.section>
  );
};
