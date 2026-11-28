import {
  AlertTriangle,
  Database,
  Download,
  Eye,
  FileHeart,
  FlaskConical,
  FlaskConicalOff,
  HeartHandshake,
  LogOut,
  MessageSquareHeart,
  Printer,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { INGREDIENT_LIST, INGREDIENTS } from '../../../domain/data/ingredients';
import { QUIZ_QUESTIONS } from '../../../domain/data/questions';
import type { IngredientId } from '../../../domain/entities/Ingredient';
import type {
  InstitutionType,
  Participant,
  StandAnalytics,
} from '../../../domain/entities/Participant';
import {
  exportCompatibilityReportToCsv,
  exportParticipantsToCsv,
  filterParticipants,
  generateCompatibilityReport,
  type CompatibilityReport,
} from '../../../domain/services/analyticsEngine';
import type { DataSourceMode } from '../../../infrastructure/persistence/repositoryFactory';
import { IngredientIllustration } from '../brand/IngredientIllustration';

interface AdminDashboardProps {
  readonly participants: readonly Participant[];
  readonly analytics: StandAnalytics;
  readonly dataSourceMode: DataSourceMode;
  readonly demosEnabled: boolean;
  readonly onToggleDemos: (enabled: boolean) => Promise<void>;
  readonly onDeleteParticipant: (id: string) => Promise<void>;
  readonly onResetDemoData: () => Promise<void>;
  readonly onClearAll: () => Promise<void>;
  readonly onLogout: () => void;
}

type ConfirmActionType =
  | 'disable_demos'
  | 'enable_demos'
  | 'reset_demos'
  | 'clear_all';

const INSTITUTIONS: readonly InstitutionType[] = [
  'UFS',
  'UNIT',
  'Outra IES',
  'Mercado / Comunidade',
];

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function awarenessLabel(value: Participant['identification']['knewLawdBefore']): string {
  if (value === 'sim') return 'Já conhecia';
  if (value === 'ouvi_falar') return 'Ouviu falar';
  return 'Primeira vez';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  participants,
  analytics,
  dataSourceMode,
  demosEnabled,
  onToggleDemos,
  onDeleteParticipant,
  onResetDemoData,
  onClearAll,
  onLogout,
}) => {
  const [search, setSearch] = useState('');
  const [ingredientFilter, setIngredientFilter] = useState<IngredientId | 'all'>('all');
  const [institutionFilter, setInstitutionFilter] = useState<InstitutionType | 'all'>('all');
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [compatReport, setCompatReport] = useState<CompatibilityReport | null>(null);
  const [pendingAction, setPendingAction] = useState<ConfirmActionType | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const confirmDialogConfig: Record<
    ConfirmActionType,
    {
      title: string;
      description: string;
      confirmLabel: string;
      tone: 'primary' | 'emerald' | 'danger';
    }
  > = {
    disable_demos: {
      title: 'Desabilitar participantes demo para o dia do CCC?',
      description:
        'Os 10 participantes pré-cadastrados de teste serão ocultados do quiz, do contador, do pareamento de duplas e dos relatórios. Nenhum participante real será apagado e você pode reativar os demos quando quiser.',
      confirmLabel: 'Sim, desabilitar demos',
      tone: 'emerald',
    },
    enable_demos: {
      title: 'Reativar os 10 participantes demo?',
      description:
        'Os 10 participantes pré-cadastrados voltarão a aparecer no quiz, nos gráficos e no relatório de compatibilidade para testes. Todos os participantes reais cadastrados continuam preservados.',
      confirmLabel: 'Sim, ativar demos',
      tone: 'primary',
    },
    reset_demos: {
      title: 'Restaurar dados para os 10 demos originais?',
      description:
        'Isso irá reativar o modo demo e substituir a lista atual pelos 10 participantes pré-cadastrados originais. Participantes adicionados manualmente neste navegador serão removidos.',
      confirmLabel: 'Sim, restaurar 10 demos',
      tone: 'danger',
    },
    clear_all: {
      title: demosEnabled
        ? 'Limpar todos os participantes?'
        : 'Limpar todos os participantes reais?',
      description: demosEnabled
        ? 'Todos os participantes exibidos no painel (reais e demos) serão removidos permanentemente deste navegador.'
        : 'Todos os participantes reais registrados no evento serão removidos deste navegador. Os demos continuarão desabilitados.',
      confirmLabel: 'Sim, limpar tudo',
      tone: 'danger',
    },
  };

  const handleConfirmPendingAction = async () => {
    if (!pendingAction || isProcessingAction) return;
    setIsProcessingAction(true);
    try {
      if (pendingAction === 'disable_demos') {
        await onToggleDemos(false);
      } else if (pendingAction === 'enable_demos') {
        await onToggleDemos(true);
      } else if (pendingAction === 'reset_demos') {
        await onResetDemoData();
      } else if (pendingAction === 'clear_all') {
        await onClearAll();
      }
      setPendingAction(null);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const filtered = useMemo(
    () =>
      filterParticipants(participants, {
        search,
        ingredientId: ingredientFilter,
        institution: institutionFilter,
      }),
    [participants, search, ingredientFilter, institutionFilter]
  );

  const handleExportCsv = () => {
    const csv = exportParticipantsToCsv(filtered);
    const blob = new Blob(['\ufeff' + csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lawd-cafe-com-case-respostas-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenCompatibilityReport = () => {
    const report = generateCompatibilityReport(participants);
    setCompatReport(report);
  };

  const handleDownloadCompatibilityCsv = () => {
    if (!compatReport) return;
    const csv = exportCompatibilityReportToCsv(compatReport);
    const blob = new Blob(['\ufeff' + csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lawd-relatorio-duplas-compatibilidade-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const maxIngredientCount = Math.max(
    1,
    ...Object.values(analytics.ingredientCounts)
  );

  const sortedInterests = useMemo(
    () =>
      Object.entries(analytics.interestCounts)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1]),
    [analytics.interestCounts]
  );

  const leaderProfile = analytics.mostPopularIngredient
    ? INGREDIENTS[analytics.mostPopularIngredient]
    : null;

  return (
    <div className="space-y-6">
      {/* Top Admin Control Header */}
      <section className="lawd-machine rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest bg-white/10 text-[#00d18f] border border-white/15">
              <Database className="w-3 h-3" />
              {dataSourceMode === 'api'
                ? 'Banco de Dados (API)'
                : 'LocalStorage • Clean Arch DB-Ready'}
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest"
              style={
                demosEnabled
                  ? {
                      backgroundColor: 'rgba(251, 191, 36, 0.14)',
                      color: '#fbbf24',
                      border: '1px solid rgba(251, 191, 36, 0.35)',
                    }
                  : {
                      backgroundColor: 'rgba(0, 209, 143, 0.16)',
                      color: '#00d18f',
                      border: '1px solid rgba(0, 209, 143, 0.4)',
                    }
              }
            >
              {demosEnabled ? (
                <>
                  <FlaskConical className="w-3 h-3" />
                  Demos Ativos (Teste)
                </>
              ) : (
                <>
                  <FlaskConicalOff className="w-3 h-3" />
                  Modo Evento CCC (Sem Demos)
                </>
              )}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight">
            Painel Administrativo • LAWD
          </h1>
          <p className="text-xs sm:text-sm text-[#cbb8e8]">
            Stand Interativo Café com Case À MESA — métricas, duplas de
            compatibilidade e networking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenCompatibilityReport}
            disabled={participants.length < 2}
            className="min-h-[42px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 text-white shadow-lg disabled:opacity-40 cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #8b3bff 0%, #6a18e0 100%)',
            }}
          >
            <FileHeart className="w-4 h-4" />
            Gerar Relatório de Duplas
          </button>

          <button
            type="button"
            onClick={() =>
              setPendingAction(demosEnabled ? 'disable_demos' : 'enable_demos')
            }
            className="min-h-[42px] px-3.5 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            style={
              demosEnabled
                ? {
                    backgroundColor: 'rgba(251, 191, 36, 0.16)',
                    color: '#fde68a',
                    border: '1px solid rgba(251, 191, 36, 0.42)',
                  }
                : {
                    backgroundColor: 'rgba(0, 209, 143, 0.18)',
                    color: '#6ee7b7',
                    border: '1px solid rgba(0, 209, 143, 0.42)',
                  }
            }
          >
            {demosEnabled ? (
              <>
                <FlaskConicalOff className="w-3.5 h-3.5" />
                Desabilitar Demos (CCC)
              </>
            ) : (
              <>
                <FlaskConical className="w-3.5 h-3.5" />
                Ativar Demos
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="min-h-[42px] px-3.5 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 text-white bg-[#00d18f]/20 border border-[#00d18f]/45 hover:bg-[#00d18f]/30 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>

          <button
            type="button"
            onClick={() => setPendingAction('reset_demos')}
            className="min-h-[42px] px-3.5 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 text-[#e9ddff] bg-white/10 border border-white/15 hover:bg-white/15 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Restaurar 10 Demos
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[42px] px-3.5 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 text-[#fda4af] bg-rose-500/15 border border-rose-400/35 hover:bg-rose-500/25 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="lawd-card rounded-2xl p-4 space-y-1">
          <span
            className="font-tech text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--suave)' }}
          >
            Participantes
          </span>
          <p className="font-tech font-bold text-3xl tabular-nums">
            {analytics.totalParticipants}
          </p>
          <p className="text-xs" style={{ color: 'var(--suave)' }}>
            {participants.filter((p) => !p.isSeedData).length} novos •{' '}
            {participants.filter((p) => p.isSeedData).length} demo
          </p>
        </div>

        <div className="lawd-card rounded-2xl p-4 space-y-1">
          <span
            className="font-tech text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--suave)' }}
          >
            Avaliação & Média
          </span>
          <p className="font-tech font-bold text-3xl tabular-nums flex items-center gap-1.5">
            {analytics.averageRating !== null ? (
              <>
                <Star className="w-6 h-6 text-[#facc15]" fill="#facc15" />
                {analytics.averageRating}
              </>
            ) : (
              '—'
            )}
          </p>
          <p className="text-xs" style={{ color: 'var(--suave)' }}>
            {analytics.feedbackCount} avaliações • Idade méd.:{' '}
            <strong style={{ color: 'var(--fg)' }}>
              {analytics.averageAge || '—'}
            </strong>
          </p>
        </div>

        <div className="lawd-card rounded-2xl p-4 space-y-1">
          <span
            className="font-tech text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--suave)' }}
          >
            Conheciam a LAWD
          </span>
          <p
            className="font-tech font-bold text-3xl tabular-nums"
            style={{ color: 'var(--acento)' }}
          >
            {analytics.knewLawdRate}%
          </p>
          <p className="text-xs" style={{ color: 'var(--suave)' }}>
            Novos públicos: {100 - analytics.knewLawdRate}%
          </p>
        </div>

        <div className="lawd-card rounded-2xl p-4 space-y-1">
          <span
            className="font-tech text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--suave)' }}
          >
            Ingrediente Líder
          </span>
          <div className="flex items-center gap-2 pt-0.5">
            {leaderProfile ? (
              <>
                <IngredientIllustration
                  ingredientId={leaderProfile.id}
                  className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm sm:text-lg leading-tight break-words">
                    {leaderProfile.name}
                  </p>
                  <p className="text-[11px] sm:text-xs mt-0.5" style={{ color: 'var(--suave)' }}>
                    Empates: {analytics.tieCount} ({analytics.tiePercentage}%)
                  </p>
                </div>
              </>
            ) : (
              <p className="font-tech text-2xl">—</p>
            )}
          </div>
        </div>
      </section>

      {/* Visual Distribution Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lawd-card rounded-3xl p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-lg flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--acento)' }} />
              Distribuição dos Ingredientes
            </h2>
            <span
              className="font-tech text-[11px] uppercase tracking-wider"
              style={{ color: 'var(--suave)' }}
            >
              Inclui empates predominantes
            </span>
          </div>

          <div className="space-y-3">
            {INGREDIENT_LIST.map((ing) => {
              const count = analytics.ingredientCounts[ing.id];
              const pct = Math.round((count / maxIngredientCount) * 100);
              return (
                <div key={ing.id} className="flex items-center gap-3">
                  <IngredientIllustration
                    ingredientId={ing.id}
                    className="w-10 h-10 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-display font-semibold">
                        {ing.name}{' '}
                        <span
                          className="font-tech font-normal"
                          style={{ color: 'var(--suave)' }}
                        >
                          ({ing.trait})
                        </span>
                      </span>
                      <span className="font-tech font-bold tabular-nums">
                        {count}
                      </span>
                    </div>
                    <div
                      className="w-full h-2.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--superficie)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${count > 0 ? Math.max(pct, 8) : 0}%`,
                          backgroundColor: ing.accentColor,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lawd-card rounded-3xl p-5 lg:col-span-5 space-y-5">
          <div>
            <h2 className="font-display font-semibold text-lg flex items-center gap-2 mb-3">
              <Users className="w-4 h-4" style={{ color: 'var(--acento)' }} />
              Instituições & Áreas
            </h2>

            <div className="grid grid-cols-2 gap-2">
              {INSTITUTIONS.map((inst) => (
                <div
                  key={inst}
                  className="rounded-xl p-2.5 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span className="text-xs font-medium leading-tight">
                    {inst}
                  </span>
                  <span
                    className="font-tech font-bold text-sm tabular-nums shrink-0"
                    style={{ color: 'var(--acento)' }}
                  >
                    {analytics.institutionCounts[inst]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span
              className="block font-tech text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--suave)' }}
            >
              Principais Interesses do Público
            </span>
            {sortedInterests.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--suave)' }}>
                Nenhum interesse registrado ainda.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {sortedInterests.map(([interest, count]) => (
                  <span
                    key={interest}
                    className="px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5"
                    style={{
                      backgroundColor: 'var(--superficie)',
                      border: '1px solid var(--linha)',
                    }}
                  >
                    <span>{interest}</span>
                    <strong
                      className="font-tech text-[11px] px-1.5 py-0.2 rounded-full text-white"
                      style={{ backgroundColor: 'var(--acento)' }}
                    >
                      {count}
                    </strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Search & Filters + Participants List */}
      <section className="lawd-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-semibold text-lg">
              Participantes Registrados ({filtered.length})
            </h2>
            <p className="text-xs" style={{ color: 'var(--suave)' }}>
              Toque em qualquer participante para ver as 4 respostas e
              compatibilidades testadas.
            </p>
          </div>

          {participants.length > 0 && (
            <button
              type="button"
              onClick={() => setPendingAction('clear_all')}
              className="font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1 px-3 py-1.5 rounded-lg cursor-pointer"
              style={{ color: 'var(--danger)' }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpar todos
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="relative sm:col-span-6">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--suave)' }}
            />
            <input
              type="search"
              placeholder="Buscar por nome, @contato, curso ou ingrediente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-[44px] pl-10 pr-3 rounded-xl text-sm leading-normal outline-none"
              style={{
                backgroundColor: 'var(--superficie)',
                color: 'var(--fg)',
                border: '1px solid var(--linha)',
              }}
            />
          </div>

          <select
            aria-label="Filtrar por ingrediente"
            value={ingredientFilter}
            onChange={(e) =>
              setIngredientFilter(e.target.value as IngredientId | 'all')
            }
            className="sm:col-span-3 h-[44px] px-3 rounded-xl text-sm leading-normal outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--fg)',
              border: '1px solid var(--linha)',
            }}
          >
            <option value="all">Todos os ingredientes</option>
            {INGREDIENT_LIST.map((ing) => (
              <option key={ing.id} value={ing.id}>
                {ing.name} ({ing.trait})
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por instituição"
            value={institutionFilter}
            onChange={(e) =>
              setInstitutionFilter(e.target.value as InstitutionType | 'all')
            }
            className="sm:col-span-3 h-[44px] px-3 rounded-xl text-sm leading-normal outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--fg)',
              border: '1px solid var(--linha)',
            }}
          >
            <option value="all">Todas as instituições</option>
            {INSTITUTIONS.map((inst) => (
              <option key={inst} value={inst}>
                {inst}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div
            className="rounded-2xl p-8 text-center space-y-2"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--suave)',
            }}
          >
            <p className="font-display font-semibold text-base">
              Nenhum participante encontrado.
            </p>
            <p className="text-xs">
              Ajuste os filtros ou clique em “Restaurar 10 Demos” para testar a
              visualização.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((p) => {
              const primaries = p.result.primaryIngredients.map(
                (id) => INGREDIENTS[id]
              );
              return (
                <div
                  key={p.id}
                  className="rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all hover:border-[var(--acento)]"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div className="flex -space-x-2 shrink-0">
                      {primaries.map((prof) => (
                        <IngredientIllustration
                          key={prof.id}
                          ingredientId={prof.id}
                          className="w-11 h-11"
                        />
                      ))}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-tech text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#8b3bff]/20 text-[#d5b3ff] tabular-nums">
                          #{p.registrationNumber}
                        </span>
                        <p className="font-display font-semibold text-sm sm:text-base truncate">
                          {p.identification.fullName}
                        </p>
                        <span
                          className="font-tech text-[11px] px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: 'var(--card-bg)',
                            color: 'var(--suave)',
                          }}
                        >
                          {p.identification.age} anos
                        </span>
                        {p.feedback && (
                          <span className="inline-flex items-center gap-0.5 font-tech text-[11px] px-2 py-0.5 rounded-full bg-[#facc15]/15 text-[#facc15]">
                            <Star className="w-3 h-3" fill="#facc15" />
                            {p.feedback.rating}
                          </span>
                        )}
                        {p.isSeedData && (
                          <span className="font-tech text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-purple-500/15 text-[var(--acento)]">
                            Demo
                          </span>
                        )}
                      </div>

                      <p
                        className="text-xs truncate mt-0.5"
                        style={{ color: 'var(--suave)' }}
                      >
                        {p.identification.institution} • {p.identification.area}
                        {p.identification.courseDetail
                          ? ` (${p.identification.courseDetail})`
                          : ''}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span
                          className="font-tech text-[11px] font-semibold px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: 'var(--acento)' }}
                        >
                          {primaries.map((pr) => pr.name).join(' + ')}
                          {p.result.isTie ? ' (Empate)' : ''}
                        </span>
                        <span
                          className="font-tech text-[11px]"
                          style={{ color: 'var(--suave)' }}
                        >
                          {formatDateTime(p.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedParticipant(p)}
                      className="min-h-[38px] px-3 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--card-bg)',
                        color: 'var(--acento)',
                        border: '1px solid var(--linha)',
                      }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Detalhes
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteParticipant(p.id)}
                      aria-label={`Remover ${p.identification.fullName}`}
                      className="w-9 h-9 rounded-xl inline-flex items-center justify-center cursor-pointer"
                      style={{
                        backgroundColor: 'rgba(225, 29, 72, 0.1)',
                        color: 'var(--danger)',
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Stand Feedbacks (Briefing Section 2) */}
      {participants.some((p) => p.feedback) && (
        <section className="lawd-card rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-semibold text-lg flex items-center gap-2">
              <MessageSquareHeart className="w-4 h-4 text-[#00d18f]" />
              Feedbacks & Avaliações do Stand ({analytics.feedbackCount})
            </h2>
            {analytics.averageRating !== null && (
              <span className="inline-flex items-center gap-1 font-tech text-xs font-bold px-2.5 py-1 rounded-full bg-[#facc15]/15 text-[#facc15]">
                <Star className="w-3.5 h-3.5" fill="#facc15" />
                {analytics.averageRating} / 5.0
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {participants
              .filter((p) => p.feedback)
              .slice(0, 6)
              .map((p) => (
                <div
                  key={`fb-${p.id}`}
                  className="rounded-2xl p-3.5 space-y-1.5"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-semibold text-sm truncate">
                      #{p.registrationNumber} {p.identification.fullName}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[#facc15] font-tech text-xs font-bold shrink-0">
                      <Star className="w-3.5 h-3.5" fill="#facc15" />
                      {p.feedback?.rating}/5
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--suave)' }}>
                    {p.feedback?.comment
                      ? `“${p.feedback.comment}”`
                      : 'Avaliação registrada sem comentário.'}
                  </p>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Briefing Credits Footer */}
      <section
        className="lawd-card rounded-2xl p-4 text-xs space-y-1"
        style={{ color: 'var(--suave)' }}
      >
        <p className="font-tech font-semibold uppercase tracking-wider" style={{ color: 'var(--acento)' }}>
          Créditos da Concepção — Café com Case À MESA (LAWD UFS)
        </p>
        <p>
          Idealização e briefing: Flávia Silva Gomes, Ervany Leticia Dorea
          Carvalhal, Guilherme Lavrador Viana, Pedro Lucas Souza Nascimento e
          Lauane.
        </p>
      </section>

      {/* Confirmation Modal for Demo Toggle, Reset & Clear Actions */}
      {pendingAction &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={confirmDialogConfig[pendingAction].title}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => !isProcessingAction && setPendingAction(null)}
          >
            <div
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl"
              style={{
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--linha)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <span
                  className="w-11 h-11 rounded-2xl inline-flex items-center justify-center shrink-0"
                  style={
                    confirmDialogConfig[pendingAction].tone === 'danger'
                      ? {
                          backgroundColor: 'rgba(251, 113, 133, 0.16)',
                          color: '#fb7185',
                        }
                      : confirmDialogConfig[pendingAction].tone === 'emerald'
                        ? {
                            backgroundColor: 'rgba(0, 209, 143, 0.16)',
                            color: '#00d18f',
                          }
                        : {
                            backgroundColor: 'rgba(139, 59, 255, 0.2)',
                            color: '#d5b3ff',
                          }
                  }
                >
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display font-bold text-lg leading-snug text-white">
                    {confirmDialogConfig[pendingAction].title}
                  </h3>
                  <p
                    className="text-xs sm:text-sm leading-relaxed"
                    style={{ color: 'var(--suave)' }}
                  >
                    {confirmDialogConfig[pendingAction].description}
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={isProcessingAction}
                  onClick={() => setPendingAction(null)}
                  className="min-h-[44px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    color: 'var(--suave)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  disabled={isProcessingAction}
                  onClick={handleConfirmPendingAction}
                  className="min-h-[44px] px-5 rounded-xl font-display font-semibold text-sm text-white cursor-pointer disabled:opacity-50"
                  style={
                    confirmDialogConfig[pendingAction].tone === 'danger'
                      ? { backgroundColor: '#e11d48' }
                      : confirmDialogConfig[pendingAction].tone === 'emerald'
                        ? { backgroundColor: '#059669' }
                        : {
                            background:
                              'linear-gradient(135deg, #8b3bff 0%, #6a18e0 100%)',
                          }
                  }
                >
                  {isProcessingAction
                    ? 'Aplicando...'
                    : confirmDialogConfig[pendingAction].confirmLabel}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Compatibility & Duos Report Modal */}
      {compatReport &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Relatório de Duplas e Compatibilidade"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setCompatReport(null)}
          >
            <div
              className="w-full sm:max-w-3xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl"
              style={{
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--linha)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-tech text-[11px] font-semibold uppercase tracking-widest bg-[#8b3bff]/20 text-[#d5b3ff] border border-[#8b3bff]/40">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    Relatório de Duplas & Networking • À MESA com a LAWD
                  </span>
                  <h3 className="font-display font-bold text-xl sm:text-2xl mt-1">
                    Mapa de Duplas / Compatibilidade Gastronômica
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--suave)' }}>
                    Precedência por ordem de cadastro (<strong>#ID menor primeiro</strong>):
                    quem se cadastrou antes tem preferência para formar dupla exclusiva com o
                    primeiro participante de maior compatibilidade disponível (ex.: 1º Caranguejo +
                    1º Coco, 2º Caranguejo + 2º Coco).
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCompatReport(null)}
                  aria-label="Fechar relatório"
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--superficie)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCompatibilityCsv}
                  className="min-h-[40px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 text-white bg-[#00d18f]/20 border border-[#00d18f]/45 hover:bg-[#00d18f]/30 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar Relatório CSV
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[40px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 text-[#e9ddff] bg-white/10 border border-white/15 hover:bg-white/15 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir / PDF
                </button>
              </div>

              {/* Report Summary KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div
                  className="rounded-2xl p-3.5"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span className="block font-tech text-[10px] uppercase tracking-wider text-[#b5a4cf]">
                    Duplas Formadas
                  </span>
                  <strong className="font-tech text-2xl text-white tabular-nums">
                    {compatReport.suggestedDuos.length}
                  </strong>
                </div>

                <div
                  className="rounded-2xl p-3.5"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span className="block font-tech text-[10px] uppercase tracking-wider text-[#b5a4cf]">
                    100% Sem Defeito
                  </span>
                  <strong className="font-tech text-2xl text-[#00d18f] tabular-nums">
                    {compatReport.perfectMatchCount}
                  </strong>
                </div>

                <div
                  className="rounded-2xl p-3.5"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span className="block font-tech text-[10px] uppercase tracking-wider text-[#b5a4cf]">
                    Química Média
                  </span>
                  <strong className="font-tech text-2xl text-[#d5b3ff] tabular-nums">
                    {compatReport.averageCompatibility}%
                  </strong>
                </div>

                <div
                  className="rounded-2xl p-3.5"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    border: '1px solid var(--linha)',
                  }}
                >
                  <span className="block font-tech text-[10px] uppercase tracking-wider text-[#b5a4cf]">
                    Interdisciplinares
                  </span>
                  <strong className="font-tech text-2xl text-white tabular-nums">
                    {compatReport.crossAreaDuoCount}
                  </strong>
                </div>
              </div>

              {/* Suggested Optimal Duos / Couples */}
              <div className="space-y-3">
                <h4 className="font-display font-semibold text-base text-white">
                  Duplas Ideais Sugeridas ({compatReport.suggestedDuos.length})
                </h4>

                <div className="space-y-3">
                  {compatReport.suggestedDuos.map((duo, index) => {
                    const ingA = INGREDIENTS[duo.compatibility.ingredientA];
                    const ingB = INGREDIENTS[duo.compatibility.ingredientB];
                    return (
                      <div
                        key={duo.id}
                        className="lawd-machine rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-tech text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-[#d5b3ff]">
                              {duo.isExtraOddMatch
                                ? 'Sugestão Extra (Trio)'
                                : `Dupla #${index + 1}`}
                            </span>
                            <span className="font-tech text-xs text-[#cbb8e8]">
                              {duo.compatibility.label}
                            </span>
                            {duo.isCrossArea && (
                              <span className="font-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#8b3bff]/25 text-[#e9ddff]">
                                Conexão entre Áreas
                              </span>
                            )}
                          </div>

                          <span
                            className="font-tech font-bold text-base tabular-nums"
                            style={{
                              color:
                                duo.compatibility.percentage === 100
                                  ? '#00d18f'
                                  : '#d5b3ff',
                            }}
                          >
                            {duo.compatibility.percentage}% Match
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div className="rounded-xl p-3 bg-white/[0.05] border border-white/10 flex items-center gap-2.5">
                            <IngredientIllustration
                              ingredientId={ingA.id}
                              className="w-11 h-11 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-display font-semibold text-sm text-white truncate">
                                <span className="font-tech text-xs text-[#00d18f] mr-1">
                                  #{duo.participantA.registrationNumber}
                                </span>
                                {duo.participantA.identification.fullName}
                              </p>
                              <p className="text-[11px] text-[#cbb8e8] truncate">
                                {ingA.name} ({ingA.trait}) •{' '}
                                {duo.participantA.identification.institution}
                              </p>
                              <p className="text-[11px] text-[#a996c7] truncate">
                                {duo.participantA.identification.courseDetail ||
                                  duo.participantA.identification.area}
                                {duo.participantA.identification.contact
                                  ? ` • ${duo.participantA.identification.contact}`
                                  : ''}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-xl p-3 bg-white/[0.05] border border-white/10 flex items-center gap-2.5">
                            <IngredientIllustration
                              ingredientId={ingB.id}
                              className="w-11 h-11 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-display font-semibold text-sm text-white truncate">
                                <span className="font-tech text-xs text-[#00d18f] mr-1">
                                  #{duo.participantB.registrationNumber}
                                </span>
                                {duo.participantB.identification.fullName}
                              </p>
                              <p className="text-[11px] text-[#cbb8e8] truncate">
                                {ingB.name} ({ingB.trait}) •{' '}
                                {duo.participantB.identification.institution}
                              </p>
                              <p className="text-[11px] text-[#a996c7] truncate">
                                {duo.participantB.identification.courseDetail ||
                                  duo.participantB.identification.area}
                                {duo.participantB.identification.contact
                                  ? ` • ${duo.participantB.identification.contact}`
                                  : ''}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-[#e3d7f7] leading-relaxed">
                          {duo.compatibility.description}
                        </p>

                        {duo.sharedInterests.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-tech text-[10px] uppercase tracking-wider text-[#b5a4cf]">
                              Pauta pra conversa:
                            </span>
                            {duo.sharedInterests.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-full text-[10px] bg-white/10 text-white"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actual Recorded Checks at Stand */}
              {compatReport.recordedMatches.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <h4 className="font-display font-semibold text-base text-white">
                    Combinações Consultadas no Stand (
                    {compatReport.recordedMatches.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {compatReport.recordedMatches.slice(0, 12).map((rec, i) => (
                      <div
                        key={`${rec.checkedAt}-${i}`}
                        className="rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
                        style={{
                          backgroundColor: 'var(--superficie)',
                          border: '1px solid var(--linha)',
                        }}
                      >
                        <div className="min-w-0">
                          <p className="font-semibold truncate">
                            {rec.participantName.split(' ')[0]} (
                            {INGREDIENTS[rec.participantIngredient].name}) +{' '}
                            {rec.partnerName.split(' ')[0]} (
                            {INGREDIENTS[rec.partnerIngredient].name})
                          </p>
                          <p className="text-[11px]" style={{ color: 'var(--suave)' }}>
                            {rec.label}
                          </p>
                        </div>
                        <strong className="font-tech text-sm text-[#00d18f] tabular-nums shrink-0">
                          {rec.percentage}%
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Participant Detail Modal */}
      {selectedParticipant &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Detalhes do participante"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedParticipant(null)}
          >
            <div
              className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl"
              style={{
                backgroundColor: 'var(--bg)',
                border: '1px solid var(--linha)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="font-tech text-[11px] font-semibold uppercase tracking-widest"
                    style={{ color: 'var(--acento)' }}
                  >
                    Ficha do Participante
                  </span>
                  <h3 className="font-display font-bold text-xl mt-0.5">
                    {selectedParticipant.identification.fullName}
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--suave)' }}>
                    {selectedParticipant.identification.age} anos •{' '}
                    {selectedParticipant.identification.institution} •{' '}
                    {selectedParticipant.identification.area}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedParticipant(null)}
                  aria-label="Fechar detalhes"
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: 'var(--superficie)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className="rounded-2xl p-3.5 grid grid-cols-2 gap-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--superficie)',
                  border: '1px solid var(--linha)',
                }}
              >
                <div>
                  <span className="block opacity-70">Contato</span>
                  <strong className="font-semibold break-all">
                    {selectedParticipant.identification.contact || 'Não informado'}
                  </strong>
                </div>
                <div>
                  <span className="block opacity-70">Curso / Atuação</span>
                  <strong className="font-semibold">
                    {selectedParticipant.identification.courseDetail || '—'}
                  </strong>
                </div>
                <div>
                  <span className="block opacity-70">Já conhecia a LAWD?</span>
                  <strong className="font-semibold">
                    {awarenessLabel(selectedParticipant.identification.knewLawdBefore)}
                  </strong>
                </div>
                <div>
                  <span className="block opacity-70">Quer novidades?</span>
                  <strong className="font-semibold">
                    {selectedParticipant.identification.wantsLawdUpdates ? 'Sim' : 'Não'}
                  </strong>
                </div>
              </div>

              <div className="lawd-machine rounded-2xl p-4 space-y-2">
                <span className="font-tech text-[11px] uppercase tracking-widest text-[#00d18f]">
                  Resultado • {selectedParticipant.result.isTie ? 'Empate Predominante' : 'Personalidade Principal'}
                </span>
                <div className="flex items-center gap-3">
                  {selectedParticipant.result.primaryIngredients.map((id) => (
                    <div key={id} className="flex items-center gap-2">
                      <IngredientIllustration ingredientId={id} className="w-12 h-12" />
                      <div>
                        <p className="font-display font-bold text-base text-white leading-none">
                          {INGREDIENTS[id].name}
                        </p>
                        <span className="font-tech text-[11px] text-[#c79bff]">
                          {INGREDIENTS[id].trait}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {selectedParticipant.result.secondaryIngredient && (
                  <p className="text-xs text-[#cbb8e8]">
                    Secundária:{' '}
                    <strong className="text-white">
                      {INGREDIENTS[selectedParticipant.result.secondaryIngredient].name}
                    </strong>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <span
                  className="font-tech text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--suave)' }}
                >
                  Respostas no Quiz
                </span>
                {QUIZ_QUESTIONS.map((q) => {
                  const chosenId = selectedParticipant.answers[q.id];
                  const chosenOption = q.options.find((o) => o.id === chosenId);
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl p-3 text-xs space-y-1"
                      style={{
                        backgroundColor: 'var(--superficie)',
                        border: '1px solid var(--linha)',
                      }}
                    >
                      <p className="font-semibold">
                        0{q.order}. {q.prompt}
                      </p>
                      <p style={{ color: 'var(--suave)' }}>
                        → {chosenOption?.text}{' '}
                        {chosenOption && (
                          <strong style={{ color: 'var(--acento)' }}>
                            ({INGREDIENTS[chosenOption.ingredientId].name})
                          </strong>
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>

              {selectedParticipant.compatibilityChecks.length > 0 && (
                <div className="space-y-2">
                  <span
                    className="font-tech text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--suave)' }}
                  >
                    Compatibilidades Registradas
                  </span>
                  <div className="space-y-1.5">
                    {selectedParticipant.compatibilityChecks.map((chk, idx) => (
                      <div
                        key={`${chk.checkedAt}-${idx}`}
                        className="rounded-xl px-3 py-2 flex items-center justify-between text-xs"
                        style={{
                          backgroundColor: 'var(--superficie)',
                          border: '1px solid var(--linha)',
                        }}
                      >
                        <span>
                          Com{' '}
                          <strong>
                            {chk.partnerName
                              ? `${chk.partnerName} (${INGREDIENTS[chk.partnerIngredientId].name})`
                              : INGREDIENTS[chk.partnerIngredientId].name}
                          </strong>{' '}
                          — {chk.label}
                        </span>
                        <strong
                          className="font-tech tabular-nums"
                          style={{ color: 'var(--acento)' }}
                        >
                          {chk.percentage}%
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
