import React, { useState, useEffect } from 'react';
import { X, Star, RotateCw } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { ReviewResult } from '../types';
import {
  addDaysToDate,
  calculateMaxReviewDate,
  getAreaColor,
  getTodayISO,
} from '../utils/helpers';

export const ReviewModal: React.FC = () => {
  const { reviewModalProblem, closeReviewModal, recordReview, showToast, topics, areas } = useApp();

  const [dataRevisao, setDataRevisao] = useState(getTodayISO);
  const [resultado, setResultado] = useState<ReviewResult>('Lembrei completamente');
  const [observacoes, setObservacoes] = useState('');
  const [proximaRevisao, setProximaRevisao] = useState('');
  const [activeInterval, setActiveInterval] = useState<number | null>(30);

  const maxAllowedDate = calculateMaxReviewDate(dataRevisao);

  useEffect(() => {
    if (reviewModalProblem) {
      const today = getTodayISO();
      setDataRevisao(today);
      setResultado('Lembrei completamente');
      setObservacoes('');
      setActiveInterval(30);
      setProximaRevisao(addDaysToDate(today, 30));
    }
  }, [reviewModalProblem]);

  useEffect(() => {
    if (!reviewModalProblem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeReviewModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reviewModalProblem, closeReviewModal]);

  if (!reviewModalProblem) return null;

  const topic = topics.find((t) => t.id === reviewModalProblem.topicId);
  const area = areas.find((a) => a.id === topic?.areaId);
  const areaColor = getAreaColor(area?.cor);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (proximaRevisao && proximaRevisao > maxAllowedDate) {
      showToast('A próxima revisão deve ocorrer em no máximo 2 meses!', 'error');
      return;
    }

    recordReview({
      problemId: reviewModalProblem.id,
      userId: reviewModalProblem.userId,
      dataRevisao,
      resultado,
      observacoes: observacoes.trim(),
      proximaRevisao: proximaRevisao || undefined,
    });

    closeReviewModal();
  };

  const setQuickInterval = (days: number) => {
    setActiveInterval(days);
    setProximaRevisao(addDaysToDate(dataRevisao, days));
  };

  const resultOptions: ReviewResult[] = [
    'Lembrei completamente',
    'Lembrei parcialmente',
    'Precisei estudar novamente',
    'Não consegui resolver',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeReviewModal();
      }}
    >
      <div className="bg-surface rounded-[14px] shadow-modal max-w-[500px] w-full max-h-[88vh] overflow-y-auto border border-border flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between sticky top-0 bg-surface z-10">
          <div className="flex items-center gap-2">
            <RotateCw className="w-4 h-4 text-icon-default stroke-[1.75]" />
            <h2 className="text-sm font-semibold text-text-main">Registrar revisão</h2>
          </div>
          <button
            type="button"
            onClick={closeReviewModal}
            className="w-8 h-8 rounded-lg text-icon-default hover:text-text-main hover:bg-surface-subtle flex items-center justify-center transition-colors"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-4">
            {/* Resumo do Problema */}
            <div className="px-3.5 py-3 rounded-[10px] bg-background-alt border border-border flex items-start gap-2.5">
              <Star className="w-[15px] h-[15px] text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 shrink-0 mt-0.5 stroke-[1.75]" />
              <div className="min-w-0">
                <h3 className="text-[13.5px] font-semibold text-text-main leading-snug">
                  {reviewModalProblem.nome}
                </h3>
                <div className="text-[11.5px] text-text-muted mt-0.5">
                  {topic && (
                    <>
                      <span
                        className="inline-block w-1.5 h-1.5 rounded-full align-middle mr-1.5 -translate-y-[1px]"
                        style={{ backgroundColor: areaColor }}
                      />
                      {topic.nome} ·{' '}
                    </>
                  )}
                  {reviewModalProblem.plataforma}
                  {reviewModalProblem.dificuldade ? ` · ${reviewModalProblem.dificuldade}` : ''}
                </div>
                {reviewModalProblem.conceitoPrincipal && (
                  <p className="text-xs text-text-secondary mt-2 leading-relaxed">
                    {reviewModalProblem.conceitoPrincipal}
                  </p>
                )}
              </div>
            </div>

            {/* Resultado */}
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-2">
                Como foi a resolução?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {resultOptions.map((opt) => {
                  const active = resultado === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setResultado(opt)}
                      className={`px-3 py-2.5 rounded-lg border text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-[var(--brand-border)] bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400'
                          : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-main'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Data da revisão + Próxima revisão */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-text-secondary">
                  Agendar próxima revisão
                </label>
                <span className="text-[11px] text-text-muted tabular-nums">
                  Máx. 60 dias ({maxAllowedDate})
                </span>
              </div>

              <div className="grid grid-cols-4 bg-surface-subtle p-0.5 rounded-lg gap-0.5 text-xs font-medium">
                {[7, 14, 30, 60].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setQuickInterval(days)}
                    className={`py-1.5 rounded-md transition-all tabular-nums ${
                      activeInterval === days
                        ? 'bg-surface text-text-main shadow-subtle'
                        : 'text-text-secondary hover:text-text-main'
                    }`}
                  >
                    +{days} dias
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">Data da revisão</label>
                  <input
                    type="date"
                    required
                    value={dataRevisao}
                    onChange={(e) => {
                      const nextDate = e.target.value;
                      setDataRevisao(nextDate);
                      if (activeInterval) {
                        setProximaRevisao(addDaysToDate(nextDate, activeInterval));
                      }
                    }}
                    className="w-full h-[33px] px-2.5 rounded-lg border border-border bg-surface text-xs text-text-main tabular-nums focus:outline-none focus:border-brand-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-text-muted mb-1">Próxima data</label>
                  <input
                    type="date"
                    max={maxAllowedDate}
                    value={proximaRevisao}
                    onChange={(e) => {
                      setActiveInterval(null);
                      setProximaRevisao(e.target.value);
                    }}
                    className="w-full h-[33px] px-2.5 rounded-lg border border-border bg-surface text-xs text-text-main tabular-nums focus:outline-none focus:border-brand-600"
                  />
                </div>
              </div>
            </div>

            {/* Notas */}
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Notas da revisão
              </label>
              <textarea
                rows={2}
                placeholder="Pontos de atenção, complexidade ou insights..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15 resize-y"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 border-t border-border-subtle flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeReviewModal}
              className="h-[34px] px-3 rounded-lg border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-xs font-medium text-text-secondary hover:text-text-main transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-[34px] px-4 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white text-xs font-medium transition-colors"
            >
              Confirmar revisão
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
