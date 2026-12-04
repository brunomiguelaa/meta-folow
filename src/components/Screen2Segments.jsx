import React from 'react';
import { CheckCircle2, Target } from 'lucide-react';
import CategoryIcon from './CategoryIcon';
import { formatNumber } from '../utils/metrics';

const COLOR_STYLES = {
  indigo: {
    iconBox: 'bg-indigo-500/20 text-indigo-400 border border-indigo-400/40',
    pctColor: 'text-indigo-400',
    barFill: 'bg-indigo-500',
    highlightText: 'text-indigo-300'
  },
  sky: {
    iconBox: 'bg-sky-500/15 text-sky-400 border border-sky-400/35',
    pctColor: 'text-sky-400',
    barFill: 'bg-sky-400',
    highlightText: 'text-sky-300'
  },
  teal: {
    iconBox: 'bg-teal-500/20 text-teal-400 border border-teal-400/40',
    pctColor: 'text-teal-400',
    barFill: 'bg-teal-500',
    highlightText: 'text-teal-300'
  },
  emerald: {
    iconBox: 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40',
    pctColor: 'text-emerald-400',
    barFill: 'bg-emerald-500',
    highlightText: 'text-emerald-300'
  },
  violet: {
    iconBox: 'bg-violet-500/20 text-violet-400 border border-violet-400/40',
    pctColor: 'text-violet-400',
    barFill: 'bg-violet-500',
    highlightText: 'text-violet-300'
  },
  cyan: {
    iconBox: 'bg-cyan-500/20 text-cyan-400 border border-cyan-400/40',
    pctColor: 'text-cyan-400',
    barFill: 'bg-cyan-500',
    highlightText: 'text-cyan-300'
  },
  rose: {
    iconBox: 'bg-rose-500/20 text-rose-400 border border-rose-400/40',
    pctColor: 'text-rose-400',
    barFill: 'bg-rose-500',
    highlightText: 'text-rose-300'
  },
  amber: {
    iconBox: 'bg-amber-500/20 text-amber-400 border border-amber-400/40',
    pctColor: 'text-amber-400',
    barFill: 'bg-amber-500',
    highlightText: 'text-amber-300'
  }
};

function getDynamicGridCols(count) {
  if (count <= 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-1 md:grid-cols-2';
  if (count === 3) return 'grid-cols-1 md:grid-cols-3';
  if (count === 4) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
  if (count <= 6) return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';
  return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4';
}

export default function Screen2Segments({ categories = [], labels }) {
  const mainCategories = categories.filter((c) => c.includeInTotal);
  const separateCategories = categories.filter((c) => !c.includeInTotal);

  const unitLabel = labels?.unitLabel || 'metas';
  const primaryLabel = labels?.primaryMetricLabel || 'Base';
  const secondaryLabel = labels?.secondaryMetricLabel || 'Novas';

  if (categories.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 bg-slate-50 text-slate-500 select-none">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center">
          <Target className="w-6 h-6" />
        </div>
        <p className="text-sm sm:text-base font-bold text-slate-700">
          Nenhuma categoria de meta cadastrada ainda.
        </p>
        <p className="text-xs text-slate-500">
          Clique em <strong>Demo Admin</strong> no rodapé para adicionar suas metas e títulos.
        </p>
      </div>
    );
  }

  const renderCard = (category) => {
    const accent = COLOR_STYLES[category.color] || COLOR_STYLES.indigo;
    const barFillWidth = Math.min(100, Math.max(0, category.percentual));
    const isSingle = category.metricMode === 'single';

    return (
      <div
        key={category.id}
        className="rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between border border-slate-700/80 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white shadow-md transition-all min-h-0"
      >
        {/* Topo do Card */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${accent.iconBox}`}
            >
              <CategoryIcon icon={category.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              {!category.includeInTotal && (
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-tight">
                  Meta Independente
                </span>
              )}
              <h2
                className={`text-sm sm:text-base lg:text-lg font-extrabold tracking-tight truncate ${accent.highlightText}`}
              >
                {category.name}
              </h2>
            </div>
          </div>

          {category.isGoalMet && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white shadow-sm shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              META BATIDA
            </span>
          )}
        </div>

        {/* Centro do Card: Realizado / Meta + Porcentagem + Barra */}
        <div className="my-auto py-1">
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <div className="tabular-nums">
              <div className="flex items-baseline gap-1 flex-wrap">
                <span className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
                  {formatNumber(category.realizadoTotal)}
                </span>
                <span className="text-sm sm:text-base font-semibold text-slate-500">/</span>
                <span className="text-sm sm:text-base font-bold text-slate-300">
                  {formatNumber(category.metaTotal)}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold ml-0.5 text-slate-400">
                  {unitLabel}
                </span>
              </div>
            </div>

            <div className="text-right tabular-nums">
              <span
                className={`text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight ${
                  category.isGoalMet ? 'text-emerald-400' : accent.pctColor
                }`}
              >
                {category.percentualFormatted}
              </span>
            </div>
          </div>

          {/* Barra de Progresso Visual */}
          <div className="w-full h-3.5 sm:h-4 rounded-full overflow-hidden p-0.5 border bg-slate-950/60 border-slate-700/80">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${
                category.isGoalMet ? 'bg-emerald-500' : accent.barFill
              }`}
              style={{ width: `${barFillWidth}%` }}
            />
          </div>
        </div>

        {/* Rodapé do Card */}
        <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between text-[11px] sm:text-xs tabular-nums text-slate-300 gap-1 flex-wrap">
          {isSingle ? (
            <div className="flex items-center gap-2">
              <span>
                Realizado:{' '}
                <strong className={`font-extrabold ${accent.highlightText}`}>
                  {formatNumber(category.realizadoSecondary)}
                </strong>
                <span className="text-slate-400 text-[10px] ml-0.5">
                  / {formatNumber(category.metaSecondary)}
                </span>
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <span>
                {primaryLabel}:{' '}
                <strong className={`font-extrabold ${accent.highlightText}`}>
                  {formatNumber(category.realizadoPrimary)}
                </strong>
                <span className="text-slate-400 text-[10px] ml-0.5">
                  / {formatNumber(category.metaPrimary)}
                </span>
              </span>
              <span className="text-slate-600 font-bold">|</span>
              <span>
                {secondaryLabel}:{' '}
                <strong className={`font-extrabold ${accent.highlightText}`}>
                  {formatNumber(category.realizadoSecondary)}
                </strong>
                <span className="text-slate-400 text-[10px] ml-0.5">
                  / {formatNumber(category.metaSecondary)}
                </span>
              </span>
            </div>
          )}

          <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400">
            Faltam{' '}
            <strong className="font-extrabold text-amber-300">
              {formatNumber(category.faltam)}
            </strong>
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-2.5 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 bg-slate-50 overflow-y-auto no-scrollbar select-none">
      {/* LINHA 1: Categorias que somam no Total Geral */}
      {mainCategories.length > 0 && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-1.5 px-1 shrink-0">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-700">
              {labels?.mainSectionTitle || 'Metas Principais (Somam no Total Geral)'}
            </span>
          </div>
          <div
            className={`flex-1 grid ${getDynamicGridCols(mainCategories.length)} gap-3 sm:gap-3.5 min-h-0`}
          >
            {mainCategories.map((category) => renderCard(category))}
          </div>
        </div>
      )}

      {/* LINHA 2: Categorias Independentes (À Parte) */}
      {separateCategories.length > 0 && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-1.5 px-1 shrink-0">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-700">
              {labels?.extraSectionTitle || 'Metas à Parte (Indicadores Independentes)'}
            </span>
          </div>
          <div
            className={`flex-1 grid ${getDynamicGridCols(separateCategories.length)} gap-3 sm:gap-3.5 min-h-0`}
          >
            {separateCategories.map((category) => renderCard(category))}
          </div>
        </div>
      )}
    </div>
  );
}
