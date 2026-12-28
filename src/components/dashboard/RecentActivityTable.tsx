import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowRight, ExternalLink } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatDatePtBR, getAreaColor, sanitizeUrl } from '../../utils/helpers';

export const RecentActivityTable: React.FC = () => {
  const { problems, topics, areas, toggleStar } = useApp();

  const recentProblems = problems
    .filter((p) => p.status === 'Resolvido')
    .slice(0, 5);

  return (
    <div className="bg-surface rounded-card border border-border overflow-hidden flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between px-5 pt-[18px] pb-3">
          <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em]">
            Atividade recente
          </h3>
          <Link
            to="/problemas"
            className="text-xs font-medium text-text-muted hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1 transition-colors"
          >
            Ver todos <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-border text-text-muted text-[11px]">
                <th className="py-2.5 px-4 font-medium">Problema</th>
                <th className="py-2.5 px-3.5 font-medium">Tópico</th>
                <th className="py-2.5 px-3.5 font-medium">Status</th>
                <th className="py-2.5 px-3.5 font-medium">Data</th>
                <th className="py-2.5 px-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {recentProblems.map((problem) => {
                const topic = topics.find((t) => t.id === problem.topicId);
                const area = areas.find((a) => a.id === topic?.areaId);
                const areaColor = getAreaColor(area?.cor);

                return (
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
                      <div className="text-[11.5px] text-text-muted mt-0.5">
                        {problem.plataforma}
                        {problem.dificuldade ? ` · ${problem.dificuldade}` : ''}
                      </div>
                    </td>

                    <td className="py-2.5 px-3.5">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11.5px] font-medium bg-surface-subtle text-text-secondary whitespace-nowrap">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: areaColor }}
                        />
                        <span>{topic ? topic.nome : 'Geral'}</span>
                      </span>
                    </td>

                    <td className="py-2.5 px-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0" />
                        <span>{problem.status}</span>
                      </span>
                    </td>

                    <td className="py-2.5 px-3.5 text-text-muted tabular-nums whitespace-nowrap">
                      {formatDatePtBR(problem.dataResolucao)}
                    </td>

                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStar(problem.id)}
                        title={problem.isStar ? 'Remover estrela' : 'Marcar como Problema Estrela'}
                        className="w-7 h-7 rounded-md hover:bg-surface-subtle inline-flex items-center justify-center transition-colors"
                      >
                        <Star
                          className={`w-[15px] h-[15px] stroke-[1.75] transition-colors ${
                            problem.isStar
                              ? 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400'
                              : 'text-icon-muted hover:text-text-secondary'
                          }`}
                        />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
