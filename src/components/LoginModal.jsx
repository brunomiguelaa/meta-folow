import React, { useState } from 'react';
import { Lock, X, Mail, KeyRound, AlertCircle, Sparkles } from 'lucide-react';
import { loginAdmin, isFirebaseConfigured } from '../services/firebase';

export default function LoginModal({ isOpen, onClose, onLoginSuccess, onEnterDemo }) {
  const [email, setEmail] = useState(isFirebaseConfigured ? '' : 'demo@metafolow.app');
  const [password, setPassword] = useState(isFirebaseConfigured ? '' : 'demo1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await loginAdmin(email, password);
      onLoginSuccess(user);
    } catch (err) {
      let friendlyMessage = 'Credenciais inválidas. Verifique seu e-mail e senha.';
      if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/wrong-password') {
        friendlyMessage = 'E-mail ou senha incorretos.';
      } else if (err?.code === 'auth/user-not-found') {
        friendlyMessage = 'Usuário administrativo não encontrado.';
      } else if (err?.code === 'auth/too-many-requests') {
        friendlyMessage = 'Muitas tentativas. Aguarde alguns instantes e tente novamente.';
      } else if (err?.message) {
        friendlyMessage = err.message;
      }
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl text-slate-800 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Fechar modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Acesso Administrativo</h2>
            <p className="text-xs text-slate-500">
              Gerencie títulos, metas, categorias e configurações do MetaFolow
            </p>
          </div>
        </div>

        {/* Acesso rápido em 1 clique ao Modo Demo */}
        <div className="mb-5 p-3.5 rounded-xl bg-gradient-to-br from-indigo-50 to-emerald-50/70 border border-indigo-200/80 flex flex-col gap-2.5">
          <div className="text-xs text-slate-700">
            <strong className="text-indigo-900">Quer explorar o painel agora?</strong> Entre em{' '}
            <strong>Modo Demonstração</strong> sem precisar de login (alterações ficam salvas apenas
            no seu navegador).
          </div>
          <button
            type="button"
            onClick={onEnterDemo}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Entrar no Painel Admin (Modo Demo)</span>
          </button>
        </div>

        <div className="relative my-4 flex items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            ou login administrativo
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              E-mail do Administrador
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@suaempresa.com"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Senha
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? 'Autenticando...' : 'Entrar com Credenciais'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
