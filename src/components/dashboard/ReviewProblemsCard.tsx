import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getAreaColor, getReviewStatus } from '../../utils/helpers';

export const ReviewProblemsCard: React.FC = () => {
  const { problems, topics, areas, openReviewModal } = useApp();

  const starProblems = useMemo(() => problems.filter((p) => p.isStar), [problems]);

  const { sortedReviewProblems, pendingCount } = useMemo(() => {
    const priorityWeight: Record<string, number> = {
      pendente: 1,
      hoje: 2,
      nunca: 3,
      em_breve: 4,
      em_dia: 5,
    };

    const list = [...starProblems].sort((a, b) => {
      const statusA = getReviewStatus(a);
      const statusB = getReviewStatus(b);
      const weightA = priorityWeight[statusA.type] || 99;
      const weightB = priorityWeight[statusB.type] || 99;
      if (weightA !== weightB) return weightA - weightB;
      return (a.proximaRevisao || '').localeCompare(b.proximaRevisao || '');
    });

    const pending = starProblems.filter((p) => {
      const st = getReviewStatus(p).type;
      return st === 'pendente' || st === 'hoje' || st === 'nunca';
    }).length;

    return { sortedReviewProblems: list.slice(0, 4), pendingCount: pending };
  }, [starProblems]);

  return (
    <div className="bg-surface p-5 rounded-card border border-border flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em]">
              Para revisar
            </h3>
            <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-text-secondary text-[11.5px] font-medium tabular-nums">
              {pendingCount}
            </span>
          </div>
          <Link
            to="/revisoes"
            className="text-xs font-medium text-text-muted hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1 transition-colors"
          >
            Ver fila <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
          </Link>
        </div>

        <div className="divide-y divide-border-subtle">
          {sortedReviewProblems.length === 0 ? (
            <div className="text-center py-8 text-xs text-text-muted">
              Nenhum problema estrela cadastrado para revisão.
            </div>
          ) : (
            sortedReviewProblems.map((problem) => {
              const topic = topics.find((t) => t.id === problem.topicId);
              const area = areas.find((a) => a.id === topic?.areaId);
              const areaColor = getAreaColor(area?.cor);
              const statusInfo = getReviewStatus(problem);

              return (
                <div
                  key={problem.id}
                  className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Star className="w-[15px] h-[15px] text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 shrink-0 mt-0.5 stroke-[1.75]" />
                    <div className="min-w-0">
                      <h4 className="text-[13px] font-medium text-text-main truncate">
                        {problem.nome}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5 text-[11.5px] text-text-muted flex-wrap">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: areaColor }}
                          />
                          <span>{topic?.nome}</span>
                        </span>
                        <span className={`inline-flex items-center gap-1.5 font-medium ${statusInfo.textClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusInfo.dotClass}`} />
                          <span>{statusInfo.shortLabel}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openReviewModal(problem)}
                    className="h-[29px] px-2.5 rounded-[7px] text-xs font-medium text-text-secondary hover:text-text-main bg-surface hover:bg-surface-hover border border-border hover:border-border-strong transition-colors shrink-0"
                  >
                    Revisar
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
