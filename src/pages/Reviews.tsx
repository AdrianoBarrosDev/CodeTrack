import React, { useState } from 'react';
import {
  RotateCw,
  Star,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  History,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  formatDatePtBR,
  getAreaColor,
  getReviewStatus,
  sanitizeUrl,
  getTodayISO,
} from '../utils/helpers';

export const Reviews: React.FC = () => {
  const { problems, topics, areas, reviews, openReviewModal } = useApp();
  const [activeSection, setActiveSection] = useState<'agora' | 'breve' | 'recentes' | 'historico'>(
    'agora'
  );

  const starProblems = problems.filter((p) => p.isStar);
  const todayStr = getTodayISO();

  const reviewNow = starProblems.filter((p) => {
    if (!p.proximaRevisao && !p.dataUltimaRevisao) return true;
    return Boolean(p.proximaRevisao && p.proximaRevisao <= todayStr);
  });

  const reviewSoon = starProblems
    .filter((p) => Boolean(p.proximaRevisao && p.proximaRevisao > todayStr))
    .sort((a, b) => (a.proximaRevisao || '').localeCompare(b.proximaRevisao || ''));

  const recentlyReviewed = starProblems
    .filter((p) => Boolean(p.dataUltimaRevisao))
    .sort((a, b) => (b.dataUltimaRevisao || '').localeCompare(a.dataUltimaRevisao || ''));

  const tabs = [
    { id: 'agora' as const, label: 'Revisar agora', count: reviewNow.length, icon: AlertCircle },
    { id: 'breve' as const, label: 'Em breve', count: reviewSoon.length, icon: Clock },
    { id: 'recentes' as const, label: 'Revisados', count: recentlyReviewed.length, icon: CheckCircle2 },
    { id: 'historico' as const, label: 'Histórico', count: reviews.length, icon: History },
  ];

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
            Revisões
          </h1>
          <p className="text-[13px] text-text-secondary mt-1">
            Sistema de revisão espaçada para consolidar os algoritmos dos Problemas Estrela.
          </p>
        </div>

        <span className="self-start sm:self-auto h-[30px] px-3 rounded-lg bg-surface-subtle text-text-secondary text-xs font-medium inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          <span>Janela máxima: 60 dias</span>
        </span>
      </div>

      {/* Abas 100% padronizadas */}
      <div>
        <div className="flex items-center gap-6 border-b border-border mb-5 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`relative py-2.5 text-[13px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  active
                    ? 'text-text-main font-semibold'
                    : 'text-text-secondary font-medium hover:text-text-main'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 stroke-[1.75] ${
                    active ? 'text-brand-600 dark:text-brand-400' : 'text-icon-muted'
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] font-medium px-1.5 py-0.5 rounded-full tabular-nums ${
                    active
                      ? 'bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400'
                      : 'bg-surface-subtle text-text-muted'
                  }`}
                >
                  {tab.count}
                </span>
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-brand-600 dark:bg-brand-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* 1. Revisar Agora */}
        {activeSection === 'agora' && (
          <div>
            {reviewNow.length === 0 ? (
              <div className="bg-surface border border-border rounded-card p-10 text-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-500 dark:text-emerald-400 mx-auto mb-2 stroke-[1.75]" />
                <h3 className="text-sm font-semibold text-text-main">
                  Todas as revisões prioritárias estão em dia
                </h3>
                <p className="text-xs text-text-muted mt-1">
                  Continue praticando novos tópicos ou confira os exercícios agendados em breve.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviewNow.map((problem) => {
                  const topic = topics.find((t) => t.id === problem.topicId);
                  const area = areas.find((a) => a.id === topic?.areaId);
                  const areaColor = getAreaColor(area?.cor);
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
                              <div className="text-[11.5px] text-text-muted mt-0.5 leading-snug">
                                <span
                                  className="inline-block w-1.5 h-1.5 rounded-full align-middle mr-1.5 -translate-y-[1px]"
                                  style={{ backgroundColor: areaColor }}
                                />
                                {topic?.nome} · {problem.plataforma}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium shrink-0 whitespace-nowrap ${statusInfo.textClass}`}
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
                              Conceito
                            </div>
                            <p>{problem.conceitoPrincipal}</p>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
                        <span className="text-[11.5px] text-text-muted tabular-nums">
                          {problem.qtdRevisoes
                            ? `${problem.qtdRevisoes} revisão(ões) anterior(es)`
                            : 'Primeira revisão'}
                        </span>
                        <button
                          type="button"
                          onClick={() => openReviewModal(problem)}
                          className="h-[30px] px-3 rounded-[7px] bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
                        >
                          <RotateCw className="w-3 h-3 stroke-[2]" />
                          <span>Revisar agora</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 2. Em Breve */}
        {activeSection === 'breve' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {reviewSoon.map((problem) => {
              const topic = topics.find((t) => t.id === problem.topicId);
              const area = areas.find((a) => a.id === topic?.areaId);
              const areaColor = getAreaColor(area?.cor);

              return (
                <article
                  key={problem.id}
                  className="bg-surface rounded-card border border-border hover:border-border-strong p-4 flex flex-col justify-between gap-3.5 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-[13.5px] font-semibold text-text-main leading-snug">
                        {problem.nome}
                      </h4>
                      <Star className="w-[15px] h-[15px] text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 shrink-0 stroke-[1.75]" />
                    </div>
                    <div className="text-[11.5px] text-text-muted mt-1 leading-snug">
                      <span
                        className="inline-block w-1.5 h-1.5 rounded-full align-middle mr-1.5 -translate-y-[1px]"
                        style={{ backgroundColor: areaColor }}
                      />
                      {topic?.nome} · {problem.plataforma}
                    </div>
                    <div className="mt-2.5">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11.5px] font-medium bg-surface-subtle text-text-secondary tabular-nums">
                        <Calendar className="w-3 h-3 text-icon-muted stroke-[1.75]" />
                        Até {formatDatePtBR(problem.proximaRevisao || '')}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
                    <a
                      href={sanitizeUrl(problem.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-text-muted hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1 transition-colors"
                    >
                      Enunciado <ExternalLink className="w-3 h-3 stroke-[1.75]" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openReviewModal(problem)}
                      className="h-[28px] px-2.5 rounded-[7px] border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-text-secondary hover:text-text-main text-xs font-medium transition-colors"
                    >
                      Antecipar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 3. Revisados Recentemente */}
        {activeSection === 'recentes' && (
          <div className="bg-surface rounded-card border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-border text-text-muted text-[11px]">
                    <th className="py-2.5 px-4 font-medium">Problema</th>
                    <th className="py-2.5 px-3.5 font-medium">Tópico</th>
                    <th className="py-2.5 px-3.5 font-medium">Última revisão</th>
                    <th className="py-2.5 px-3.5 font-medium">Total</th>
                    <th className="py-2.5 px-3.5 font-medium">Próxima</th>
                    <th className="py-2.5 px-4 font-medium text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {recentlyReviewed.map((p) => {
                    const topic = topics.find((t) => t.id === p.topicId);
                    const area = areas.find((a) => a.id === topic?.areaId);
                    const areaColor = getAreaColor(area?.cor);
                    return (
                      <tr key={p.id} className="hover:bg-surface-hover transition-colors">
                        <td className="py-2.5 px-4 font-medium text-text-main">
                          <span className="inline-flex items-center gap-2">
                            <Star className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 shrink-0 stroke-[1.75]" />
                            {p.nome}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-text-secondary">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: areaColor }}
                            />
                            <span>{topic?.nome}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 text-text-main tabular-nums">
                          {p.dataUltimaRevisao ? formatDatePtBR(p.dataUltimaRevisao) : '—'}
                        </td>
                        <td className="py-2.5 px-3.5 text-text-muted tabular-nums">
                          {p.qtdRevisoes}x
                        </td>
                        <td className="py-2.5 px-3.5 text-text-muted tabular-nums">
                          {p.proximaRevisao ? formatDatePtBR(p.proximaRevisao) : '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => openReviewModal(p)}
                            className="h-[28px] px-2.5 rounded-[7px] border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-xs font-medium text-text-secondary hover:text-text-main transition-colors"
                          >
                            Revisar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Histórico Completo (Timeline Minimalista) */}
        {activeSection === 'historico' && (
          <div className="bg-surface rounded-card border border-border overflow-hidden">
            <div className="divide-y divide-border-subtle">
              {reviews.map((rev) => {
                const problem = problems.find((p) => p.id === rev.problemId);
                const topic = topics.find((t) => t.id === problem?.topicId);
                const area = areas.find((a) => a.id === topic?.areaId);
                const areaColor = getAreaColor(area?.cor);

                return (
                  <div
                    key={rev.id}
                    className="px-5 py-3.5 hover:bg-surface-hover transition-colors flex items-start gap-3.5"
                  >
                    <div className="pt-1.5 shrink-0">
                      <span
                        className="block w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: areaColor }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-[13px] font-semibold text-text-main">
                            {problem?.nome || 'Problema'}
                          </h4>
                          <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-text-secondary text-[11px] font-medium">
                            {rev.resultado}
                          </span>
                        </div>
                        <span className="text-[11.5px] text-text-muted tabular-nums shrink-0">
                          {formatDatePtBR(rev.dataRevisao)}
                        </span>
                      </div>
                      {rev.observacoes && (
                        <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
                          {rev.observacoes}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
