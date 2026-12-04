import React from 'react';
import { RefreshCw, TrendingUp, Target, CheckCircle2 } from 'lucide-react';
import { formatNumber } from '../utils/metrics';

/**
 * Gráfico Circular (Donut SVG) compacto para caber com folga dentro da faixa
 */
function DonutGauge({ percent, trackColor, fillColor, textColor, subTextColor }) {
  const size = 96;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, Number(percent) || 0));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  const formattedPct = `${(Number.isFinite(percent) ? percent : 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })}%`;

  return (
    <div className="relative flex items-center justify-center shrink-0">
      <svg
        className="w-16 h-16 sm:w-20 sm:h-20 lg:w-[88px] lg:h-[88px] -rotate-90"
        viewBox={`0 0 ${size} ${size}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={fillColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center tabular-nums">
        <span
          className={`text-xs sm:text-sm lg:text-base font-extrabold tracking-tight leading-none ${textColor}`}
        >
          {formattedPct}
        </span>
        <span
          className={`text-[8px] sm:text-[9px] font-bold uppercase tracking-wider mt-0.5 ${subTextColor}`}
        >
          Atingido
        </span>
      </div>
    </div>
  );
}

export default function Screen1Overview({ totals, labels }) {
  const {
    metaPrimary,
    realizadoPrimary,
    pctPrimary,
    isPrimaryGoalMet,

    metaSecondary,
    realizadoSecondary,
    pctSecondary,
    isSecondaryGoalMet,

    metaGeral,
    realizadoGeral,
    pctTotalGeral,
    isTotalGoalMet,

    compPrimaryPct,
    compPrimaryFormatted,
    compSecondaryFormatted
  } = totals;

  const primaryLabel = labels?.primaryMetricLabel || 'Recorrentes / Base';
  const secondaryLabel = labels?.secondaryMetricLabel || 'Novas Metas';
  const totalLabel = labels?.totalMetricLabel || 'Total Geral';

  const hasPrimaryMetric = metaPrimary > 0 || realizadoPrimary > 0;

  // Paleta SaaS neutra (Slate escuro) com destaques em Indigo (#4F46E5) e Emerald (#10B981)
  const allRows = [
    {
      id: 'primary',
      show: hasPrimaryMetric,
      title: primaryLabel,
      icon: RefreshCw,
      meta: metaPrimary,
      realizado: realizadoPrimary,
      faltam: Math.max(0, metaPrimary - realizadoPrimary),
      pct: pctPrimary,
      isGoalMet: isPrimaryGoalMet,
      accentFill: isPrimaryGoalMet ? '#10B981' : '#818CF8',
      barClass: isPrimaryGoalMet ? 'bg-emerald-400' : 'bg-indigo-400',
      realizadoClass: isPrimaryGoalMet ? 'text-emerald-300' : 'text-indigo-300',
      iconClass: isPrimaryGoalMet
        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-400/30'
        : 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30'
    },
    {
      id: 'secondary',
      show: hasPrimaryMetric || metaSecondary > 0 || realizadoSecondary > 0,
      title: secondaryLabel,
      icon: TrendingUp,
      meta: metaSecondary,
      realizado: realizadoSecondary,
      faltam: Math.max(0, metaSecondary - realizadoSecondary),
      pct: pctSecondary,
      isGoalMet: isSecondaryGoalMet,
      accentFill: isSecondaryGoalMet ? '#10B981' : '#38BDF8',
      barClass: isSecondaryGoalMet ? 'bg-emerald-400' : 'bg-sky-400',
      realizadoClass: isSecondaryGoalMet ? 'text-emerald-300' : 'text-sky-300',
      iconClass: isSecondaryGoalMet
        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-400/30'
        : 'bg-sky-500/15 text-sky-300 border-sky-400/30'
    },
    {
      id: 'total',
      show: true,
      title: totalLabel,
      icon: Target,
      meta: metaGeral,
      realizado: realizadoGeral,
      faltam: Math.max(0, metaGeral - realizadoGeral),
      pct: pctTotalGeral,
      isGoalMet: isTotalGoalMet,
      accentFill: '#10B981',
      barClass: 'bg-emerald-400',
      realizadoClass: 'text-emerald-300',
      iconClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/30'
    }
  ];

  const rows = allRows.filter((r) => r.show);

  const primaryWidth =
    realizadoGeral > 0 ? Math.min(100, Math.max(0, compPrimaryPct)) : 50;
  const secondaryWidth =
    realizadoGeral > 0 ? Math.min(100, Math.max(0, 100 - primaryWidth)) : 50;

  return (
    <div className="flex-1 flex flex-col justify-between gap-2.5 sm:gap-3 px-4 sm:px-6 lg:px-8 py-3 bg-slate-50 overflow-hidden select-none">
      {/* Faixas Horizontais em Slate Escuro de Alto Contraste */}
      <div className="flex-1 flex flex-col justify-between gap-2.5 sm:gap-3 min-h-0">
        {rows.map((row) => {
          const IconComponent = row.icon;
          const barFillWidth = Math.min(100, Math.max(0, row.pct));

          return (
            <div
              key={row.id}
              className="flex-1 rounded-2xl px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-4 sm:gap-6 border border-slate-700/80 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white shadow-md min-h-0"
            >
              {/* Esquerda: Ícone + Título + Barra linear */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-[190px] sm:min-w-[250px]">
                <div
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 border ${row.iconClass}`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg lg:text-xl font-extrabold tracking-tight text-white truncate">
                      {row.title}
                    </h2>
                    {row.isGoalMet && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        Meta Batida
                      </span>
                    )}
                  </div>
                  <div className="w-32 sm:w-40 h-1.5 rounded-full overflow-hidden mt-1.5 bg-slate-700/80">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${row.barClass}`}
                      style={{ width: `${barFillWidth}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Centro: 3 Blocos (META | REALIZADO | FALTAM) */}
              <div className="flex-1 grid grid-cols-3 gap-2 sm:gap-3.5 max-w-xl tabular-nums">
                <div className="rounded-xl px-3 py-1.5 sm:py-2 border border-slate-700/80 bg-slate-800/70 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-400">
                    Meta
                  </span>
                  <span className="text-base sm:text-xl lg:text-2xl font-extrabold tracking-tight mt-0.5 block text-white">
                    {formatNumber(row.meta)}
                  </span>
                </div>

                <div className="rounded-xl px-3 py-1.5 sm:py-2 border border-slate-700/80 bg-slate-800/70 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-400">
                    Realizado
                  </span>
                  <span
                    className={`text-base sm:text-xl lg:text-2xl font-extrabold tracking-tight mt-0.5 block ${row.realizadoClass}`}
                  >
                    {formatNumber(row.realizado)}
                  </span>
                </div>

                <div className="rounded-xl px-3 py-1.5 sm:py-2 border border-slate-700/80 bg-slate-800/70 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider block text-slate-400">
                    Faltam
                  </span>
                  <span className="text-base sm:text-xl lg:text-2xl font-extrabold tracking-tight mt-0.5 block text-amber-300">
                    {formatNumber(row.faltam)}
                  </span>
                </div>
              </div>

              {/* Direita: Gráfico em Círculo (Donut) */}
              <div className="flex items-center justify-end shrink-0">
                <DonutGauge
                  percent={row.pct}
                  trackColor="rgba(148,163,184,0.2)"
                  fillColor={row.accentFill}
                  textColor="text-white"
                  subTextColor="text-slate-400"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* FAIXA INFERIOR: Composição do Resultado Geral */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-700/80 shadow-md rounded-2xl px-4 sm:px-6 py-2.5 text-white shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Composição do Resultado ({totalLabel})
          </span>

          <div className="text-xs sm:text-sm font-bold tabular-nums text-white flex items-center gap-2.5 flex-wrap">
            {hasPrimaryMetric && (
              <>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-400 inline-block" />
                  <span>
                    <strong className="text-indigo-300">{compPrimaryFormatted}</strong>{' '}
                    {primaryLabel}
                  </span>
                </span>
                <span className="text-slate-600">|</span>
              </>
            )}
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
              <span>
                <strong className="text-emerald-300">{compSecondaryFormatted}</strong>{' '}
                {secondaryLabel}
              </span>
            </span>
          </div>
        </div>

        {/* Stacked Bar Horizontal */}
        <div className="w-full h-5 sm:h-6 bg-slate-950/60 rounded-lg overflow-hidden flex border border-slate-700/80 p-0.5 gap-0.5">
          {realizadoGeral > 0 ? (
            <>
              {primaryWidth > 0 && (
                <div
                  className="h-full bg-indigo-500 rounded-l-md transition-all duration-700 flex items-center justify-center overflow-hidden"
                  style={{ width: `${primaryWidth}%` }}
                >
                  {primaryWidth >= 14 && (
                    <span className="text-[11px] font-extrabold text-white tabular-nums px-2 truncate">
                      {primaryLabel}: {formatNumber(realizadoPrimary)} ({compPrimaryFormatted})
                    </span>
                  )}
                </div>
              )}
              {secondaryWidth > 0 && (
                <div
                  className={`h-full bg-emerald-500 transition-all duration-700 flex items-center justify-center overflow-hidden ${
                    primaryWidth > 0 ? 'rounded-r-md' : 'rounded-md'
                  }`}
                  style={{ width: `${secondaryWidth}%` }}
                >
                  {secondaryWidth >= 14 && (
                    <span className="text-[11px] font-extrabold text-slate-950 tabular-nums px-2 truncate">
                      {secondaryLabel}: {formatNumber(realizadoSecondary)} ({compSecondaryFormatted})
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[11px] text-slate-400">
              Aguardando lançamento de resultados realizados para exibir a proporção
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
