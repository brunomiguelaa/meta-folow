import React from 'react';
import { Lock, Clock, Building2, SlidersHorizontal } from 'lucide-react';

export default function FooterTV({
  organizationName,
  updatedAt,
  isDemoMode = false,
  onLockClick,
  onDemoAdminClick
}) {
  const formattedDate = React.useMemo(() => {
    if (!updatedAt) return 'Sincronizado';
    try {
      const date = new Date(updatedAt);
      if (isNaN(date.getTime())) return 'Sincronizado';
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return 'Sincronizado';
    }
  }, [updatedAt]);

  return (
    <footer className="w-full px-4 sm:px-6 lg:px-8 py-2 bg-white border-t border-slate-200/80 flex items-center justify-between text-[11px] sm:text-xs text-slate-500 shrink-0 select-none gap-2">
      {/* Esquerda: Identificação configurável da unidade */}
      <div className="flex items-center gap-1.5 font-semibold text-slate-700 min-w-0">
        <Building2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
        <span className="truncate">{organizationName || 'MetaFolow • Unidade Demo'}</span>
      </div>

      {/* Direita: Atualização + Botão Demo Admin + Cadeado (Login completo) */}
      <div
        className="flex items-center gap-2 sm:gap-3 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hidden sm:flex items-center gap-1.5 text-slate-500 tabular-nums">
          <Clock className="w-3.5 h-3.5 text-indigo-600" />
          <span>Última atualização: {formattedDate}</span>
        </div>

        <button
          type="button"
          onClick={onDemoAdminClick}
          title="Abrir Painel Administrativo em Modo Demonstração (1 clique)"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold transition-colors"
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>{isDemoMode ? 'Abrir Admin (Demo)' : 'Demo Admin'}</span>
        </button>

        <button
          type="button"
          onClick={onLockClick}
          title="Login Administrativo (Firebase Auth)"
          aria-label="Abrir login administrativo"
          className="p-1.5 rounded-lg text-slate-400 opacity-50 hover:opacity-100 hover:bg-slate-100 hover:text-indigo-600 transition-all focus:outline-none focus:opacity-100"
        >
          <Lock className="w-3.5 h-3.5" />
        </button>
      </div>
    </footer>
  );
}
