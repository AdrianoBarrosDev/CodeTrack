import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronLeft,
  Plus,
  Star,
  CheckCircle2,
  Calendar,
  ExternalLink,
  RotateCw,
  BarChart2,
  Trash2,
  Target,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatDatePtBR, getAreaColor, getReviewStatus, sanitizeUrl } from '../utils/helpers';

export const TopicDetail: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const { topics, areas, problems, openAddProblem, toggleStar, deleteProblem, openReviewModal } =
    useApp();

  const [activeTab, setActiveTab] = useState<'todos' | 'estrelas' | 'estatisticas'>('todos');

  const topic = topics.find((t) => t.id === topicId);
  const area = areas.find((a) => a.id === topic?.areaId);

  if (!topic || !area) {
    return (
      <div className="text-center py-16">
        <h2 className="text-base font-semibold text-text-main">Tópico não encontrado</h2>
        <Link
          to="/assuntos"
          className="text-brand-600 dark:text-brand-400 text-xs font-medium hover:underline mt-2 inline-block"
        >
          Voltar para Meus assuntos
        </Link>
      </div>
    );
  }

  const areaColor = getAreaColor(area.cor);
  const topicProblems = problems.filter((p) => p.topicId === topic.id);
  const solvedProblems = topicProblems.filter((p) => p.status === 'Resolvido');
  const starProblems = topicProblems.filter((p) => p.isStar);
  const targetMeta = topic.metaProblemas || 10;
  const pctMeta = Math.min(100, Math.round((solvedProblems.length / targetMeta) * 100));

  const lastStudied = [...topicProblems].sort((a, b) =>
    b.dataResolucao.localeCompare(a.dataResolucao)
  )[0];

  const diffCounts = [
    {
      name: 'Fácil',
      value: topicProblems.filter(
        (p) => p.dificuldade === 'Fácil' || (Number(p.dificuldade) > 0 && Number(p.dificuldade) < 1200)
      ).length,
    },
    {
      name: 'Médio',
      value: topicProblems.filter(
        (p) =>
          p.dificuldade === 'Médio' ||
          (Number(p.dificuldade) >= 1200 && Number(p.dificuldade) <= 1600)
      ).length,
    },
    {
      name: 'Difícil',
      value: topicProblems.filter(
        (p) => p.dificuldade === 'Difícil' || Number(p.dificuldade) > 1600
      ).length,
    },
  ];
  const maxDiff = Math.max(...diffCounts.map((d) => d.value), 1);

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <Link
            to="/assuntos"
            className="inline-flex items-center gap-1 text-xs font-medium text-text-muted hover:text-text-main transition-colors mb-2"
          >
            <ChevronLeft className="w-3.5 h-3.5 stroke-[1.75]" /> Voltar para Meus assuntos
          </Link>
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-[7px] h-[7px] rounded-full shrink-0"
              style={{ backgroundColor: areaColor }}
            />
            <span className="text-xs font-medium text-text-secondary">{area.nome}</span>
          </div>
          <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
            {topic.nome}
          </h1>
          {topic.descricao && (
            <p className="text-[13px] text-text-secondary mt-1 max-w-2xl">{topic.descricao}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => openAddProblem(topic.id)}
          className="self-start sm:self-auto h-[34px] px-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-[12.5px] inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>Adicionar problema</span>
        </button>
      </div>

      {/* Faixa unificada de 4 métricas */}
      <section className="bg-surface border border-border rounded-card overflow-hidden grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Resolvidos</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {solvedProblems.length}
          </div>
        </div>

        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Problemas Estrela</span>
            <Star className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {starProblems.length}
          </div>
        </div>

        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Meta do tópico</span>
            <Target className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {solvedProblems.length}
            <span className="text-xs font-normal text-text-muted ml-1">
              / {targetMeta} ({pctMeta}%)
            </span>
          </div>
        </div>

        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Último estudo</span>
            <Calendar className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[17px] font-semibold text-text-main pt-1 tabular-nums truncate">
            {lastStudied ? formatDatePtBR(lastStudied.dataResolucao) : '—'}
          </div>
        </div>
      </section>

      {/* Abas unificadas */}
      <div>
        <div className="flex items-center gap-6 border-b border-border mb-5 overflow-x-auto no-scrollbar">
          {[
            { id: 'todos' as const, label: 'Todos os problemas', count: topicProblems.length },
            { id: 'estrelas' as const, label: 'Problemas Estrela', count: starProblems.length, icon: Star },
            { id: 'estatisticas' as const, label: 'Estatísticas', icon: BarChart2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-2.5 text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  active
                    ? 'text-text-main font-semibold'
                    : 'text-text-secondary font-medium hover:text-text-main'
                }`}
              >
                {Icon && (
                  <Icon
                    className={`w-3.5 h-3.5 stroke-[1.75] ${
                      active ? 'text-brand-600 dark:text-brand-400' : 'text-icon-muted'
                    }`}
                  />
                )}
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[11px] font-medium px-1.5 py-0.5 rounded-full tabular-nums ${
                      active
                        ? 'bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400'
                        : 'bg-surface-subtle text-text-muted'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-brand-600 dark:bg-brand-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Aba 1: Todos os Problemas */}
        {activeTab === 'todos' && (
          <div className="bg-surface rounded-card border border-border overflow-hidden">
            {topicProblems.length === 0 ? (
              <div className="text-center py-12 px-4">
                <p className="text-xs text-text-muted">
                  Nenhum problema cadastrado neste tópico ainda.
                </p>
                <button
                  type="button"
                  onClick={() => openAddProblem(topic.id)}
                  className="mt-3 h-8 px-3 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-medium transition-colors"
                >
                  Cadastrar primeiro exercício
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-border text-text-muted text-[11px]">
                      <th className="py-2.5 px-4 font-medium">Problema</th>
                      <th className="py-2.5 px-3.5 font-medium">Plataforma</th>
                      <th className="py-2.5 px-3.5 font-medium">Dificuldade</th>
                      <th className="py-2.5 px-3.5 font-medium">Status</th>
                      <th className="py-2.5 px-3.5 font-medium">Data</th>
                      <th className="py-2.5 px-3.5 font-medium text-center">Estrela</th>
                      <th className="py-2.5 px-4 w-11"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {topicProblems.map((problem) => (
                      <tr key={problem.id} className="hover:bg-surface-hover transition-colors group">
                        <td className="py-2.5 px-4">
                          <a
                            href={sanitizeUrl(problem.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-text-main hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>{problem.nome}</span>
                            <ExternalLink className="w-3 h-3 text-icon-muted opacity-0 group-hover:opacity-100 transition-opacity stroke-[1.75]" />
                          </a>
                        </td>
                        <td className="py-2.5 px-3.5">
                          <span className="px-2 py-0.5 rounded-md text-[11.5px] font-medium bg-surface-subtle text-text-secondary">
                            {problem.plataforma}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-text-secondary">
                          {problem.dificuldade || '—'}
                        </td>
                        <td className="py-2.5 px-3.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary whitespace-nowrap">
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                problem.status === 'Resolvido'
                                  ? 'bg-emerald-500 dark:bg-emerald-400'
                                  : problem.status === 'Em andamento'
                                  ? 'bg-sky-500 dark:bg-sky-400'
                                  : 'bg-amber-500 dark:bg-amber-400'
                              }`}
                            />
                            <span>{problem.status}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-text-muted tabular-nums whitespace-nowrap">
                          {formatDatePtBR(problem.dataResolucao)}
                        </td>
                        <td className="py-2.5 px-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => toggleStar(problem.id)}
                            className="w-7 h-7 rounded-md hover:bg-surface-subtle inline-flex items-center justify-center transition-colors"
                          >
                            <Star
                              className={`w-[15px] h-[15px] stroke-[1.75] ${
                                problem.isStar
                                  ? 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400'
                                  : 'text-icon-muted hover:text-text-secondary'
                              }`}
                            />
                          </button>
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Excluir o problema "${problem.nome}"?`)) {
                                deleteProblem(problem.id);
                              }
                            }}
                            className="w-7 h-7 rounded-md text-icon-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 inline-flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                            title="Excluir problema"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Aba 2: Problemas Estrela (Limpo — sem borda amarela grossa) */}
        {activeTab === 'estrelas' && (
          <div>
            {starProblems.length === 0 ? (
              <div className="bg-surface border border-border rounded-card p-10 text-center">
                <Star className="w-6 h-6 text-icon-muted mx-auto mb-2 stroke-[1.75]" />
                <h3 className="text-sm font-semibold text-text-main">
                  Nenhum Problema Estrela neste tópico
                </h3>
                <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
                  Marque a estrela nos problemas clássicos da lista para adicioná-los ao seu ciclo de revisão.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {starProblems.map((problem) => {
                  const statusInfo = getReviewStatus(problem);

                  return (
                    <article
                      key={problem.id}
                      className="bg-surface rounded-card border border-border hover:border-border-strong p-5 flex flex-col justify-between gap-3.5 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <Star className="w-[15px] h-[15px] text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 shrink-0 mt-0.5 stroke-[1.75]" />
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-text-main leading-snug">
                                {problem.nome}
                              </h3>
                              <div className="text-[11.5px] text-text-muted mt-0.5">
                                {problem.plataforma}
                                {problem.dificuldade ? ` · ${problem.dificuldade}` : ''}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium shrink-0 ${statusInfo.textClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
                            <span>{statusInfo.shortLabel}</span>
                          </span>
                        </div>

                        {problem.conceitoPrincipal && (
                          <div
                            className="px-3 py-2.5 rounded-lg bg-surface-subtle border-l-2 text-xs text-text-secondary leading-relaxed"
                            style={{ borderLeftColor: areaColor }}
                          >
                            <div className="text-[10px] font-semibold uppercase tracking-[0.05em] text-text-muted mb-0.5">
                              Conceito principal
                            </div>
                            <p>{problem.conceitoPrincipal}</p>
                          </div>
                        )}

                        {problem.motivoEstrela && (
                          <p className="text-xs text-text-muted leading-relaxed">
                            {problem.motivoEstrela}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-2 text-xs">
                        <span className="text-[11.5px] text-text-muted tabular-nums">
                          {problem.dataUltimaRevisao
                            ? `Revisado ${problem.qtdRevisoes}x · ${formatDatePtBR(problem.dataUltimaRevisao)}`
                            : 'Nunca revisado'}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <a
                            href={sanitizeUrl(problem.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-7 h-7 rounded-md text-icon-default hover:text-text-main hover:bg-surface-subtle inline-flex items-center justify-center transition-colors"
                            title="Abrir enunciado"
                          >
                            <ExternalLink className="w-3.5 h-3.5 stroke-[1.75]" />
                          </a>
                          <button
                            type="button"
                            onClick={() => openReviewModal(problem)}
                            className="h-[29px] px-2.5 rounded-[7px] border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-text-secondary hover:text-text-main font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
                          >
                            <RotateCw className="w-3 h-3 stroke-[1.75]" />
                            <span>Revisar</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Aba 3: Estatísticas do Tópico */}
        {activeTab === 'estatisticas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-surface p-5 rounded-card border border-border">
              <h3 className="text-sm font-semibold text-text-main mb-4">
                Distribuição por dificuldade
              </h3>
              <div className="space-y-3">
                {diffCounts.map((d) => {
                  const pct = Math.round((d.value / maxDiff) * 100);
                  return (
                    <div key={d.name} className="grid grid-cols-[72px_1fr_40px] items-center gap-3">
                      <span className="text-xs text-text-secondary">{d.name}</span>
                      <div className="h-2 bg-surface-subtle rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: areaColor }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-text-main text-right tabular-nums">
                        {d.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-surface p-5 rounded-card border border-border">
              <h3 className="text-sm font-semibold text-text-main mb-3">
                Resumo de retenção
              </h3>
              <div className="divide-y divide-border-subtle text-xs">
                <div className="py-3 first:pt-0 flex items-center justify-between">
                  <span className="text-text-secondary">Problemas resolvidos</span>
                  <strong className="font-semibold text-text-main tabular-nums">
                    {solvedProblems.length}
                  </strong>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="text-text-secondary">Problemas Estrela</span>
                  <strong className="font-semibold text-text-main tabular-nums">
                    {starProblems.length}
                  </strong>
                </div>
                <div className="py-3 last:pb-0 flex items-center justify-between">
                  <span className="text-text-secondary">Revisados pelo menos 1x</span>
                  <strong className="font-semibold text-text-main tabular-nums">
                    {starProblems.filter((p) => (p.qtdRevisoes || 0) > 0).length}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
