import React from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function HeaderTV({
  title,
  activeScreen,
  onSelectScreen,
  isPaused,
  onTogglePause,
  progressPercent,
  transitionSeconds,
  isDemoMode = false
}) {
  return (
    <header className="relative w-full bg-white border-b border-slate-200 shadow-sm shrink-0 select-none">
      {/* Barra fina superior mostrando o tempo restante para a troca automática de tela */}
      <div className="w-full h-1 bg-slate-100 overflow-hidden">
        <div
          className={`h-full transition-all duration-150 ease-linear ${
            isPaused ? 'bg-amber-500' : 'bg-indigo-600'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
        />
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        {/* Esquerda: Marca MetaFolow + Título do Painel */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <BrandLogo compact />
          <div className="h-6 w-px bg-slate-200 hidden sm:block shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-sm sm:text-base lg:text-lg xl:text-xl font-bold tracking-tight text-slate-800 truncate">
              {title || 'Painel Estratégico de Metas'}
            </h1>
            {isDemoMode && (
              <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                <Sparkles className="w-3 h-3" />
                Modo Demo
              </span>
            )}
          </div>
        </div>

        {/* Direita: Controle de Pausa + Paginação das 2 Telas */}
        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePause();
            }}
            title={isPaused ? 'Retomar rotação automática' : 'Pausar rotação automática'}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors border ${
              isPaused
                ? 'bg-amber-50 text-amber-700 border-amber-300'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
            }`}
          >
            {isPaused ? (
              <>
                <Play className="w-3 h-3 fill-current" />
                <span className="hidden md:inline">Pausado (Clique p/ retomar)</span>
                <span className="md:hidden">Pausado</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3" />
                <span>Auto ({transitionSeconds}s)</span>
              </>
            )}
          </button>

          {/* Indicador das 2 Telas */}
          <div
            className="flex items-center gap-2 sm:gap-2.5 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onSelectScreen(0)}
              className="flex items-center gap-1.5 group focus:outline-none"
            >
              <span
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeScreen === 0
                    ? 'w-6 bg-indigo-600'
                    : 'w-2.5 bg-slate-300 group-hover:bg-slate-400'
                }`}
              />
              <span
                className={`text-[11px] sm:text-xs font-semibold tracking-wide transition-colors ${
                  activeScreen === 0 ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                1. Visão Geral
              </span>
            </button>

            <span className="text-slate-300 text-xs">|</span>

            <button
              type="button"
              onClick={() => onSelectScreen(1)}
              className="flex items-center gap-1.5 group focus:outline-none"
            >
              <span
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeScreen === 1
                    ? 'w-6 bg-indigo-600'
                    : 'w-2.5 bg-slate-300 group-hover:bg-slate-400'
                }`}
              />
              <span
                className={`text-[11px] sm:text-xs font-semibold tracking-wide transition-colors ${
                  activeScreen === 1 ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                2. Por Categoria
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
