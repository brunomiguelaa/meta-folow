/**
 * Utilitários de cálculo de metas dinâmicas, normalização de categorias,
 * porcentagens seguras (sem NaN / divisão por zero) e formatação pt-BR.
 */

export const AVAILABLE_ICONS = [
  { id: 'target', label: 'Alvo / Meta' },
  { id: 'trending-up', label: 'Crescimento' },
  { id: 'dollar-sign', label: 'Receita' },
  { id: 'shopping-bag', label: 'Vendas' },
  { id: 'briefcase', label: 'Enterprise' },
  { id: 'users', label: 'Equipe' },
  { id: 'rocket', label: 'Expansão' },
  { id: 'trophy', label: 'Destaque' },
  { id: 'globe', label: 'Digital / Online' },
  { id: 'zap', label: 'Inside Sales' },
  { id: 'layers', label: 'Operações' },
  { id: 'award', label: 'Qualidade' },
  { id: 'clock', label: 'Recorrência' },
  { id: 'star', label: 'Contas VIP' }
];

export const AVAILABLE_COLORS = [
  { id: 'indigo', label: 'Indigo', swatch: '#6366F1' },
  { id: 'sky', label: 'Sky', swatch: '#38BDF8' },
  { id: 'teal', label: 'Teal', swatch: '#14B8A6' },
  { id: 'emerald', label: 'Emerald', swatch: '#10B981' },
  { id: 'violet', label: 'Violet', swatch: '#8B5CF6' },
  { id: 'cyan', label: 'Cyan', swatch: '#06B6D4' },
  { id: 'rose', label: 'Rose', swatch: '#F43F5E' },
  { id: 'amber', label: 'Amber', swatch: '#F59E0B' }
];

export const DEFAULT_LABELS = {
  organizationName: 'MetaFolow • Comercial Demo',
  primaryMetricLabel: 'Renovações',
  secondaryMetricLabel: 'Novas Vendas',
  totalMetricLabel: 'Total de Vendas',
  unitLabel: 'vendas',
  mainSectionTitle: 'Equipes & Canais de Vendas (Somam no Total Geral)',
  extraSectionTitle: 'Campanhas & Metas à Parte'
};

/**
 * Converte qualquer valor para inteiro positivo seguro (>= 0)
 */
export function toSafeInt(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed);
}

/**
 * Calcula a porcentagem tratando divisão por zero.
 */
export function calculatePercentage(realizado, meta) {
  const r = toSafeInt(realizado);
  const m = toSafeInt(meta);
  if (m <= 0) return 0;
  const pct = (r / m) * 100;
  return Number.isFinite(pct) ? pct : 0;
}

/**
 * Formata porcentagem no padrão brasileiro com 1 casa decimal (ex: "85,0%")
 */
export function formatPercent(value) {
  const safeVal = Number.isFinite(value) ? value : 0;
  return `${safeVal.toLocaleString('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })}%`;
}

/**
 * Formata número inteiro no padrão brasileiro com separador de milhar (ex: "1.300")
 */
export function formatNumber(value) {
  const safeVal = toSafeInt(value);
  return safeVal.toLocaleString('pt-BR');
}

/**
 * Normaliza a estrutura do dashboard garantindo o formato dinâmico `categories`.
 * Caso o documento recebido não possua `categories` (ex.: estrutura antiga),
 * utiliza os dados padrão de vendas definidos em `fallbackData`.
 */
export function normalizeDashboardData(rawData, fallbackData) {
  const hasValidCategories = Array.isArray(rawData?.categories);
  const source = hasValidCategories ? rawData : fallbackData || {};

  const labels = {
    ...DEFAULT_LABELS,
    ...(fallbackData?.labels || {}),
    ...(source.labels || {})
  };

  const categories = Array.isArray(source.categories)
    ? source.categories.map((cat, idx) => normalizeCategory(cat, idx))
    : [];

  return {
    campaignTitle:
      source.campaignTitle ||
      fallbackData?.campaignTitle ||
      'Painel de Metas Comerciais — Q4',
    transitionSeconds: Math.min(
      300,
      Math.max(5, Number(source.transitionSeconds) || fallbackData?.transitionSeconds || 20)
    ),
    updatedAt: source.updatedAt || new Date().toISOString(),
    forceReloadTimestamp: rawData?.forceReloadTimestamp ?? source.forceReloadTimestamp ?? null,
    labels,
    categories
  };
}

export function normalizeCategory(cat, index = 0) {
  const colorFallback = AVAILABLE_COLORS[index % AVAILABLE_COLORS.length].id;
  const includeInTotal = cat?.includeInTotal !== false;
  const metricMode = cat?.metricMode === 'single' ? 'single' : 'dual';

  return {
    id: cat?.id || `cat_${Date.now()}_${index}`,
    name: typeof cat?.name === 'string' ? cat.name : `Meta ${index + 1}`,
    icon: cat?.icon || 'target',
    color: cat?.color || colorFallback,
    includeInTotal,
    metricMode,
    metaPrimary: metricMode === 'single' ? 0 : toSafeInt(cat?.metaPrimary),
    realizadoPrimary: metricMode === 'single' ? 0 : toSafeInt(cat?.realizadoPrimary),
    metaSecondary: toSafeInt(cat?.metaSecondary),
    realizadoSecondary: toSafeInt(cat?.realizadoSecondary)
  };
}

/**
 * Calcula todas as métricas consolidadas (Tela 1) e por categoria (Tela 2).
 * Apenas categorias com `includeInTotal: true` somam nos totais gerais da Tela 1.
 */
export function computeDashboardMetrics(dashboardData) {
  const labels = {
    ...DEFAULT_LABELS,
    ...(dashboardData?.labels || {})
  };

  const rawCategories = Array.isArray(dashboardData?.categories)
    ? dashboardData.categories
    : [];

  let totalMetaPrimary = 0;
  let totalRealizadoPrimary = 0;
  let totalMetaSecondary = 0;
  let totalRealizadoSecondary = 0;

  const categoriesList = rawCategories.map((rawCat, idx) => {
    const cat = normalizeCategory(rawCat, idx);
    const isSingle = cat.metricMode === 'single';

    const metaPrimary = isSingle ? 0 : toSafeInt(cat.metaPrimary);
    const realizadoPrimary = isSingle ? 0 : toSafeInt(cat.realizadoPrimary);
    const metaSecondary = toSafeInt(cat.metaSecondary);
    const realizadoSecondary = toSafeInt(cat.realizadoSecondary);

    const metaTotal = isSingle ? metaSecondary : metaPrimary + metaSecondary;
    const realizadoTotal = isSingle ? realizadoSecondary : realizadoPrimary + realizadoSecondary;
    const percentual = calculatePercentage(realizadoTotal, metaTotal);
    const isGoalMet = metaTotal > 0 && percentual >= 100;

    if (cat.includeInTotal) {
      totalMetaPrimary += metaPrimary;
      totalRealizadoPrimary += realizadoPrimary;
      totalMetaSecondary += metaSecondary;
      totalRealizadoSecondary += realizadoSecondary;
    }

    return {
      ...cat,
      metaPrimary,
      realizadoPrimary,
      metaSecondary,
      realizadoSecondary,
      metaTotal,
      realizadoTotal,
      faltam: Math.max(0, metaTotal - realizadoTotal),
      percentual,
      percentualFormatted: formatPercent(percentual),
      isGoalMet
    };
  });

  const totalMetaGeral = totalMetaPrimary + totalMetaSecondary;
  const totalRealizadoGeral = totalRealizadoPrimary + totalRealizadoSecondary;

  const pctPrimary = calculatePercentage(totalRealizadoPrimary, totalMetaPrimary);
  const pctSecondary = calculatePercentage(totalRealizadoSecondary, totalMetaSecondary);
  const pctTotalGeral = calculatePercentage(totalRealizadoGeral, totalMetaGeral);

  const compPrimaryPct = calculatePercentage(totalRealizadoPrimary, totalRealizadoGeral);
  const compSecondaryPct =
    totalRealizadoGeral > 0
      ? Math.max(0, 100 - Number(compPrimaryPct.toFixed(1)))
      : 0;

  return {
    labels,
    totals: {
      metaPrimary: totalMetaPrimary,
      realizadoPrimary: totalRealizadoPrimary,
      pctPrimary,
      pctPrimaryFormatted: formatPercent(pctPrimary),
      isPrimaryGoalMet: totalMetaPrimary > 0 && pctPrimary >= 100,

      metaSecondary: totalMetaSecondary,
      realizadoSecondary: totalRealizadoSecondary,
      pctSecondary,
      pctSecondaryFormatted: formatPercent(pctSecondary),
      isSecondaryGoalMet: totalMetaSecondary > 0 && pctSecondary >= 100,

      metaGeral: totalMetaGeral,
      realizadoGeral: totalRealizadoGeral,
      pctTotalGeral,
      pctTotalGeralFormatted: formatPercent(pctTotalGeral),
      isTotalGoalMet: totalMetaGeral > 0 && pctTotalGeral >= 100,

      compPrimaryPct,
      compPrimaryFormatted: formatPercent(compPrimaryPct),
      compSecondaryPct,
      compSecondaryFormatted: formatPercent(compSecondaryPct)
    },
    categories: categoriesList
  };
}
