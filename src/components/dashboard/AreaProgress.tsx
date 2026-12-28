import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getAreaColor } from '../../utils/helpers';
import { AreaIcon } from '../ui/AreaIcon';

export const AreaProgress: React.FC = () => {
  const { areas, topics, problems } = useApp();

  return (
    <div className="bg-surface p-5 rounded-card border border-border flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em]">
            Progresso por área
          </h3>
          <Link
            to="/assuntos"
            className="text-xs font-medium text-text-muted hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1 transition-colors"
          >
            Ver assuntos <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" />
          </Link>
        </div>

        <div className="space-y-3.5">
          {areas.map((area) => {
            const areaTopics = topics.filter((t) => t.areaId === area.id);
            const areaTopicIds = areaTopics.map((t) => t.id);
            const solvedCount = problems.filter(
              (p) => areaTopicIds.includes(p.topicId) && p.status === 'Resolvido'
            ).length;

            const topicsTarget = areaTopics.reduce((acc, t) => acc + (t.metaProblemas || 10), 0);
            const target = topicsTarget > 0 ? topicsTarget : 20;
            const percentage = Math.min(100, Math.round((solvedCount / target) * 100));
            const areaColor = getAreaColor(area.cor);

            return (
              <div key={area.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2.5 text-[13px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-[26px] h-[26px] rounded-[7px] bg-surface-subtle flex items-center justify-center shrink-0">
                      <AreaIcon name={area.icone} className="w-[15px] h-[15px]" />
                    </div>
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: areaColor }}
                    />
                    <span className="font-medium text-text-main truncate">
                      {area.nome}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs tabular-nums shrink-0">
                    <span className="text-text-muted">
                      {solvedCount}/{target}
                    </span>
                    <span className="font-semibold text-text-main w-9 text-right">
                      {percentage}%
                    </span>
                  </div>
                </div>

                {/* Barra fina 4px na cor harmônica da área */}
                <div className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: areaColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
