import React, { useState, useEffect } from 'react';
import {
  Save,
  LogOut,
  RefreshCw,
  CheckCircle2,
  Calculator,
  Sparkles,
  Tv,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  SlidersHorizontal,
  Layers,
  LayoutGrid,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import CategoryIcon from './CategoryIcon';
import {
  AVAILABLE_ICONS,
  AVAILABLE_COLORS,
  DEFAULT_LABELS,
  toSafeInt,
  computeDashboardMetrics,
  formatNumber,
  normalizeDashboardData
} from '../utils/metrics';
import {
  DASHBOARD_PRESETS,
  INITIAL_DASHBOARD_DATA,
  saveDashboardData,
  triggerForceReloadTVs,
  logoutAdmin
} from '../services/firebase';

export default function AdminPanel({
  dashboardData,
  user,
  onExitToTV,
  onLogoutSuccess
}) {
  const isDemo = Boolean(user?.isDemo);

  const [formData, setFormData] = useState(() =>
    normalizeDashboardData(dashboardData, INITIAL_DASHBOARD_DATA)
  );
  const [showLabelsConfig, setShowLabelsConfig] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reloadingTVs, setReloadingTVs] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (dashboardData) {
      setFormData(normalizeDashboardData(dashboardData, INITIAL_DASHBOARD_DATA));
    }
  }, [dashboardData]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleLabelChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      labels: {
        ...prev.labels,
        [field]: value
      }
    }));
  };

  const handleCategoryChange = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.categories];
      const current = { ...updated[index] };

      if (
        ['metaPrimary', 'realizadoPrimary', 'metaSecondary', 'realizadoSecondary'].includes(field)
      ) {
        current[field] = value === '' ? 0 : toSafeInt(value);
      } else if (field === 'metricMode') {
        current.metricMode = value;
        if (value === 'single') {
          current.metaPrimary = 0;
          current.realizadoPrimary = 0;
        }
      } else {
        current[field] = value;
      }

      updated[index] = current;
      return { ...prev, categories: updated };
    });
  };

  const handleAddCategory = (includeInTotal = true) => {
    setFormData((prev) => {
      const nextIdx = prev.categories.length;
      const color = AVAILABLE_COLORS[nextIdx % AVAILABLE_COLORS.length].id;
      const newCategory = {
        id: `meta_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: includeInTotal ? `Nova Meta ${nextIdx + 1}` : `Projeto à Parte ${nextIdx + 1}`,
        icon: includeInTotal ? 'target' : 'rocket',
        color,
        includeInTotal,
        metricMode: includeInTotal ? 'dual' : 'single',
        metaPrimary: includeInTotal ? 100 : 0,
        realizadoPrimary: includeInTotal ? 50 : 0,
        metaSecondary: 50,
        realizadoSecondary: 25
      };

      return {
        ...prev,
        categories: [...prev.categories, newCategory]
      };
    });
    showToast(
      includeInTotal
        ? 'Nova meta adicionada (soma no Total Geral).'
        : 'Nova meta independente (à parte) adicionada.'
    );
  };

  const handleRemoveCategory = (index) => {
    setFormData((prev) => ({
      ...prev,
      categories: prev.categories.filter((_, i) => i !== index)
    }));
  };

  const handleMoveCategory = (index, direction) => {
    setFormData((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.categories.length) return prev;
      const updated = [...prev.categories];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return { ...prev, categories: updated };
    });
  };

  const handleApplyPreset = (presetKey) => {
    const preset = DASHBOARD_PRESETS[presetKey];
    if (!preset) return;
    setFormData((prev) =>
      normalizeDashboardData(
        {
          ...prev,
          campaignTitle: preset.campaignTitle,
          transitionSeconds: preset.transitionSeconds,
          labels: { ...preset.labels },
          categories: structuredClone(preset.categories)
        },
        INITIAL_DASHBOARD_DATA
      )
    );
    showToast(`Modelo "${preset.name}" carregado! Clique em Salvar para publicar na TV.`);
  };

  const previewMetrics = computeDashboardMetrics(formData);
  const mainCount = formData.categories.filter((c) => c.includeInTotal).length;
  const separateCount = formData.categories.filter((c) => !c.includeInTotal).length;

  const handleSaveAndPublish = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const sanitizedTransition = Math.min(
        300,
        Math.max(5, toSafeInt(formData.transitionSeconds) || 20)
      );

      const cleanedLabels = {
        organizationName:
          formData.labels.organizationName?.trim() || DEFAULT_LABELS.organizationName,
        primaryMetricLabel:
          formData.labels.primaryMetricLabel?.trim() || DEFAULT_LABELS.primaryMetricLabel,
        secondaryMetricLabel:
          formData.labels.secondaryMetricLabel?.trim() || DEFAULT_LABELS.secondaryMetricLabel,
        totalMetricLabel:
          formData.labels.totalMetricLabel?.trim() || DEFAULT_LABELS.totalMetricLabel,
        unitLabel: formData.labels.unitLabel?.trim() || DEFAULT_LABELS.unitLabel,
        mainSectionTitle:
          formData.labels.mainSectionTitle?.trim() || DEFAULT_LABELS.mainSectionTitle,
        extraSectionTitle:
          formData.labels.extraSectionTitle?.trim() || DEFAULT_LABELS.extraSectionTitle
      };

      const cleanedCategories = formData.categories.map((cat, idx) => ({
        ...cat,
        name: cat.name?.trim() || `Meta ${idx + 1}`,
        metaPrimary: cat.metricMode === 'single' ? 0 : toSafeInt(cat.metaPrimary),
        realizadoPrimary: cat.metricMode === 'single' ? 0 : toSafeInt(cat.realizadoPrimary),
        metaSecondary: toSafeInt(cat.metaSecondary),
        realizadoSecondary: toSafeInt(cat.realizadoSecondary)
      }));

      await saveDashboardData(
        {
          ...dashboardData,
          campaignTitle:
            formData.campaignTitle.trim() || 'Painel Estratégico de Metas',
          transitionSeconds: sanitizedTransition,
          labels: cleanedLabels,
          categories: cleanedCategories
        },
        { isDemo }
      );
      onExitToTV();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      showToast('Erro ao salvar. Verifique suas permissões ou use o Modo Demo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleForceReload = async () => {
    setReloadingTVs(true);
    try {
      await triggerForceReloadTVs(
        {
          ...dashboardData,
          ...formData,
          transitionSeconds: toSafeInt(formData.transitionSeconds) || 20
        },
        { isDemo }
      );
      showToast('Sinal de sincronização enviado para todas as TVs!');
    } catch (error) {
      console.error('Erro ao forçar recarregamento:', error);
      showToast('Não foi possível enviar o comando para as TVs.', 'error');
    } finally {
      setReloadingTVs(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    onLogoutSuccess();
  };

  const labels = formData.labels || DEFAULT_LABELS;

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-800 flex flex-col">
      {/* Toast Flutuante */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border transition-all ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-300 text-red-800'
              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Barra Superior do Painel Admin */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm px-4 sm:px-6 lg:px-10 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <BrandLogo compact />
          <div className="h-6 w-px bg-slate-200 hidden sm:block" />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold text-slate-900">
                Painel Administrativo — Construtor de Metas
              </h1>
              {isDemo && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Sparkles className="w-3 h-3" />
                  Modo Demo (Local)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Personalize títulos, indicadores, adicione ou remova categorias e defina o que soma no total geral
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExitToTV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs sm:text-sm font-semibold text-slate-700 border border-slate-200 transition-colors"
          >
            <Tv className="w-4 h-4 text-indigo-600" />
            <span>Ver Modo TV</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-xs sm:text-sm font-semibold text-red-700 border border-red-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-5 space-y-5">
        <form onSubmit={handleSaveAndPublish} className="space-y-5">
          {/* 1. Resumo Consolidado Automático (Prévia da Tela 1) */}
          <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
                  Prévia Automática do Total Geral (Tela 1)
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Somando <strong>{mainCount}</strong> categoria(s) no Total Geral •{' '}
                <strong>{separateCount}</strong> à parte
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-xs text-slate-500 block truncate">
                  {labels.primaryMetricLabel} (Total)
                </span>
                <div className="text-xl font-extrabold text-slate-900 mt-1">
                  {formatNumber(previewMetrics.totals.realizadoPrimary)}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    / {formatNumber(previewMetrics.totals.metaPrimary)}
                  </span>
                </div>
                <span className="text-xs font-bold text-indigo-600">
                  {previewMetrics.totals.pctPrimaryFormatted} da meta
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-xs text-slate-500 block truncate">
                  {labels.secondaryMetricLabel} (Total)
                </span>
                <div className="text-xl font-extrabold text-slate-900 mt-1">
                  {formatNumber(previewMetrics.totals.realizadoSecondary)}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    / {formatNumber(previewMetrics.totals.metaSecondary)}
                  </span>
                </div>
                <span className="text-xs font-bold text-indigo-600">
                  {previewMetrics.totals.pctSecondaryFormatted} da meta
                </span>
              </div>

              <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3.5">
                <span className="text-xs text-indigo-900 font-medium block truncate">
                  {labels.totalMetricLabel}
                </span>
                <div className="text-xl font-extrabold text-slate-900 mt-1">
                  {formatNumber(previewMetrics.totals.realizadoGeral)}{' '}
                  <span className="text-xs font-normal text-slate-500">
                    / {formatNumber(previewMetrics.totals.metaGeral)} {labels.unitLabel}
                  </span>
                </div>
                <span className="text-xs font-bold text-emerald-600">
                  {previewMetrics.totals.pctTotalGeralFormatted} atingido
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                <span className="text-xs text-slate-500 block">Composição Atual</span>
                <div className="text-xs sm:text-sm font-bold text-slate-700 mt-2 space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 truncate">{labels.primaryMetricLabel}:</span>
                    <span className="text-indigo-600 shrink-0">
                      {previewMetrics.totals.compPrimaryFormatted}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 truncate">{labels.secondaryMetricLabel}:</span>
                    <span className="text-emerald-600 shrink-0">
                      {previewMetrics.totals.compSecondaryFormatted}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Configurações de Títulos, Rótulos e Modelos Prontos */}
          <section className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowLabelsConfig((prev) => !prev)}
              className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between bg-slate-50/70 hover:bg-slate-100/70 transition-colors text-left"
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
                  Configurações do Sistema, Títulos e Rótulos
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span>{showLabelsConfig ? 'Recolher' : 'Expandir'}</span>
                {showLabelsConfig ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </div>
            </button>

            {showLabelsConfig && (
              <div className="p-4 sm:p-5 space-y-5 border-t border-slate-200">
                {/* Modelos Prontos (Templates 1 clique) */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      Carregar Modelo Pronto (Opcional)
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Adapte todo o sistema para diferentes negócios em 1 clique e depois edite livremente:
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {Object.entries(DASHBOARD_PRESETS).map(([key, preset]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleApplyPreset(key)}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 text-xs font-bold text-slate-700 hover:text-indigo-700 border border-slate-300 hover:border-indigo-300 transition-colors"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Campos de Títulos e Nomenclaturas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Título Principal (Cabeçalho da TV)
                    </label>
                    <input
                      type="text"
                      value={formData.campaignTitle}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, campaignTitle: e.target.value }))
                      }
                      placeholder="Ex: Painel de Metas Comerciais — Q4"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nome da Organização / Unidade (Rodapé)
                    </label>
                    <input
                      type="text"
                      value={labels.organizationName}
                      onChange={(e) => handleLabelChange('organizationName', e.target.value)}
                      placeholder="Ex: MetaFolow • Comercial Demo"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Unidade de Medida (ex: vendas, pedidos, contratos, metas)
                    </label>
                    <input
                      type="text"
                      value={labels.unitLabel}
                      onChange={(e) => handleLabelChange('unitLabel', e.target.value)}
                      placeholder="Ex: vendas"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-indigo-700 mb-1">
                      Nome do Indicador 1 (Base / Recorrente)
                    </label>
                    <input
                      type="text"
                      value={labels.primaryMetricLabel}
                      onChange={(e) => handleLabelChange('primaryMetricLabel', e.target.value)}
                      placeholder="Ex: Renovações"
                      className="w-full bg-indigo-50/40 border border-indigo-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-emerald-700 mb-1">
                      Nome do Indicador 2 (Novos / Expansão)
                    </label>
                    <input
                      type="text"
                      value={labels.secondaryMetricLabel}
                      onChange={(e) => handleLabelChange('secondaryMetricLabel', e.target.value)}
                      placeholder="Ex: Novas Vendas"
                      className="w-full bg-emerald-50/40 border border-emerald-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Nome do Indicador Consolidado (Tela 1)
                    </label>
                    <input
                      type="text"
                      value={labels.totalMetricLabel}
                      onChange={(e) => handleLabelChange('totalMetricLabel', e.target.value)}
                      placeholder="Ex: Total Geral"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-1 lg:col-span-1">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Título da Seção Principal (Tela 2)
                    </label>
                    <input
                      type="text"
                      value={labels.mainSectionTitle}
                      onChange={(e) => handleLabelChange('mainSectionTitle', e.target.value)}
                      placeholder="Ex: Metas por Equipe & Canal"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                    />
                  </div>

                  <div className="sm:col-span-1 lg:col-span-1">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Título da Seção Independente / À Parte (Tela 2)
                    </label>
                    <input
                      type="text"
                      value={labels.extraSectionTitle}
                      onChange={(e) => handleLabelChange('extraSectionTitle', e.target.value)}
                      placeholder="Ex: Iniciativas à Parte"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Transição Automática das Telas (Segundos)
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[15, 20, 30, 45].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({ ...prev, transitionSeconds: preset }))
                          }
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                            Number(formData.transitionSeconds) === preset
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {preset}s
                        </button>
                      ))}
                      <input
                        type="number"
                        min="5"
                        max="300"
                        value={formData.transitionSeconds}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            transitionSeconds: e.target.value
                          }))
                        }
                        className="w-16 bg-slate-50 border border-slate-300 rounded-xl px-2 py-1.5 text-sm font-bold text-slate-900 text-center tabular-nums focus:outline-none focus:border-indigo-600 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 3. Construtor Dinâmico de Categorias / Metas */}
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-indigo-600" />
                <div>
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
                    Categorias e Metas ({formData.categories.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Adicione, renomeie, reordene ou remova categorias. Defina em cada card se ele{' '}
                    <strong>soma no Total Geral</strong> ou fica <strong>à parte</strong>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddCategory(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Meta (Soma no Geral)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddCategory(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4 text-violet-600" />
                  <span>Adicionar Meta à Parte</span>
                </button>
              </div>
            </div>

            {formData.categories.length === 0 ? (
              <div className="bg-white border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
                <Layers className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-bold text-slate-700">
                  Nenhuma categoria cadastrada
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Clique em &quot;Adicionar Meta&quot; acima ou escolha um dos modelos prontos para começar.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.categories.map((cat, index) => {
                  const catMetrics = previewMetrics.categories[index];
                  const isSingle = cat.metricMode === 'single';

                  return (
                    <div
                      key={cat.id}
                      className={`bg-white border shadow-sm rounded-2xl p-4 sm:p-5 flex flex-col gap-4 transition-all ${
                        cat.includeInTotal
                          ? 'border-slate-200'
                          : 'border-violet-200 bg-violet-50/15'
                      }`}
                    >
                      {/* Cabeçalho do Card: Ícone + Input de Nome + Ações (Mover/Remover) */}
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center shrink-0">
                            <CategoryIcon icon={cat.icon} className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <input
                              type="text"
                              value={cat.name}
                              onChange={(e) =>
                                handleCategoryChange(index, 'name', e.target.value)
                              }
                              placeholder="Nome da meta ou categoria"
                              className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-600 focus:bg-white rounded-lg px-2.5 py-1 text-sm sm:text-base font-bold text-slate-900 focus:outline-none"
                            />
                            <div className="flex items-center gap-2 mt-1 text-[11px] tabular-nums">
                              <span
                                className={`font-extrabold ${
                                  catMetrics?.isGoalMet ? 'text-emerald-600' : 'text-indigo-600'
                                }`}
                              >
                                {catMetrics?.percentualFormatted || '0,0%'}
                              </span>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-500">
                                {formatNumber(catMetrics?.realizadoTotal || 0)} /{' '}
                                {formatNumber(catMetrics?.metaTotal || 0)} {labels.unitLabel}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Botões de Ordem e Excluir */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveCategory(index, -1)}
                            disabled={index === 0}
                            title="Mover para cima"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveCategory(index, 1)}
                            disabled={index === formData.categories.length - 1}
                            title="Mover para baixo"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveCategory(index)}
                            title="Remover categoria"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Controles de Comportamento: Soma no Geral vs À Parte + Modo 2 Indicadores vs Único */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">
                            Impacto no Número Geral
                          </span>
                          <div className="grid grid-cols-2 gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleCategoryChange(index, 'includeInTotal', true)
                              }
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                cat.includeInTotal
                                  ? 'bg-indigo-600 text-white shadow-sm'
                                  : 'text-slate-600 hover:bg-slate-200/70'
                              }`}
                            >
                              Soma no Geral
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCategoryChange(index, 'includeInTotal', false)
                              }
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                !cat.includeInTotal
                                  ? 'bg-violet-600 text-white shadow-sm'
                                  : 'text-slate-600 hover:bg-slate-200/70'
                              }`}
                            >
                              É à Parte
                            </button>
                          </div>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex flex-col gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1">
                            Tipo de Indicadores
                          </span>
                          <div className="grid grid-cols-2 gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleCategoryChange(index, 'metricMode', 'dual')
                              }
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                !isSingle
                                  ? 'bg-slate-800 text-white shadow-sm'
                                  : 'text-slate-600 hover:bg-slate-200/70'
                              }`}
                            >
                              2 Indicadores
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCategoryChange(index, 'metricMode', 'single')
                              }
                              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                                isSingle
                                  ? 'bg-slate-800 text-white shadow-sm'
                                  : 'text-slate-600 hover:bg-slate-200/70'
                              }`}
                            >
                              Meta Única
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Aparência do Card: Ícone e Cor */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-semibold text-slate-500">
                            Ícone:
                          </label>
                          <select
                            value={cat.icon}
                            onChange={(e) =>
                              handleCategoryChange(index, 'icon', e.target.value)
                            }
                            className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-600"
                          >
                            {AVAILABLE_ICONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-slate-500 mr-0.5">
                            Cor:
                          </span>
                          {AVAILABLE_COLORS.map((col) => (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => handleCategoryChange(index, 'color', col.id)}
                              title={col.label}
                              className={`w-5 h-5 rounded-full transition-transform ${
                                cat.color === col.id
                                  ? 'ring-2 ring-offset-2 ring-slate-800 scale-110'
                                  : 'opacity-70 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: col.swatch }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Campos Numéricos (2 ou 4 campos dependendo do modo) */}
                      <div className="grid grid-cols-2 gap-3 tabular-nums">
                        {!isSingle && (
                          <>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1 truncate">
                                Meta — {labels.primaryMetricLabel}
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={cat.metaPrimary ?? 0}
                                onChange={(e) =>
                                  handleCategoryChange(index, 'metaPrimary', e.target.value)
                                }
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-indigo-700 mb-1 truncate">
                                Realizado — {labels.primaryMetricLabel}
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={cat.realizadoPrimary ?? 0}
                                onChange={(e) =>
                                  handleCategoryChange(
                                    index,
                                    'realizadoPrimary',
                                    e.target.value
                                  )
                                }
                                className="w-full bg-indigo-50/50 border border-indigo-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                              />
                            </div>
                          </>
                        )}

                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1 truncate">
                            {isSingle ? 'Meta Total' : `Meta — ${labels.secondaryMetricLabel}`}
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={cat.metaSecondary ?? 0}
                            onChange={(e) =>
                              handleCategoryChange(index, 'metaSecondary', e.target.value)
                            }
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-indigo-600 focus:bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-emerald-700 mb-1 truncate">
                            {isSingle
                              ? 'Realizado'
                              : `Realizado — ${labels.secondaryMetricLabel}`}
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={cat.realizadoSecondary ?? 0}
                            onChange={(e) =>
                              handleCategoryChange(
                                index,
                                'realizadoSecondary',
                                e.target.value
                              )
                            }
                            className="w-full bg-emerald-50/50 border border-emerald-300 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 4. Barra Fixa de Publicação e Sincronização */}
          <section className="sticky bottom-3 z-20 bg-white/95 backdrop-blur border border-slate-200 shadow-lg rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              {isDemo ? (
                <span>
                  <strong className="text-indigo-700">Modo Demo ativo:</strong> ao salvar, o
                  painel da TV atualiza instantaneamente no seu navegador.
                </span>
              ) : (
                <span>
                  Alterações são sincronizadas em tempo real com todas as Smart TVs conectadas via
                  Firestore.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 justify-end">
              <button
                type="button"
                onClick={handleForceReload}
                disabled={reloadingTVs}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 border border-slate-300 transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${reloadingTVs ? 'animate-spin' : ''}`} />
                <span>Forçar Recarregamento das TVs</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs sm:text-sm font-bold text-white shadow-sm transition-all disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Publicando...' : 'Salvar e Publicar na TV'}</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </section>
        </form>
      </main>
    </div>
  );
}
