import React, { useMemo } from 'react';
import { CheckCircle2, Star, BookOpen, Target, TrendingUp } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getReviewStatus } from '../../utils/helpers';

export const StatCards: React.FC = () => {
  const { problems, areas, user } = useApp();

  const totalSolved = problems.filter((p) => p.status === 'Resolvido').length;
  const starCount = problems.filter((p) => p.isStar).length;

  const pendingReviewsCount = useMemo(() => {
    return problems.filter((p) => {
      if (!p.isStar) return false;
      const st = getReviewStatus(p).type;
      return st === 'pendente' || st === 'hoje' || st === 'nunca';
    }).length;
  }, [problems]);

  const topicsStudied = useMemo(() => {
    return new Set(
      problems.filter((p) => p.status === 'Resolvido').map((p) => p.topicId)
    ).size;
  }, [problems]);

  const solvedLast3Days = useMemo(() => {
    const solvedDates = problems
      .filter((p) => p.status === 'Resolvido' && p.dataResolucao)
      .map((p) => p.dataResolucao)
      .sort();
    const latestProblemDate = solvedDates.length > 0 ? solvedDates[solvedDates.length - 1] : null;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const refStr = latestProblemDate && latestProblemDate > todayStr ? latestProblemDate : todayStr;
    const [y, m, d] = refStr.split('-').map(Number);
    const refDate = new Date(y, m - 1, d);

    const targetDates: string[] = [];
    for (let i = 0; i < 3; i++) {
      const dayObj = new Date(refDate);
      dayObj.setDate(refDate.getDate() - i);
      targetDates.push(dayObj.toISOString().split('T')[0]);
    }

    return problems.filter(
      (p) => p.status === 'Resolvido' && targetDates.includes(p.dataResolucao)
    ).length;
  }, [problems]);

  const userMeta = user.metaGlobal && user.metaGlobal > 0 ? user.metaGlobal : 100;
  const completionRate = Math.min(100, Math.round((totalSolved / userMeta) * 100));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {/* 1. Problemas Resolvidos */}
      <div className="bg-surface px-[18px] py-4 rounded-card border border-border flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
          <span>Problemas resolvidos</span>
          <CheckCircle2 className="w-[15px] h-[15px] text-icon-muted stroke-[1.75]" />
        </div>
        <div className="text-[26px] font-semibold text-text-main tracking-[-0.03em] leading-none tabular-nums">
          {totalSolved}
        </div>
        <div className="flex items-center gap-1.5 text-[11.5px] text-text-muted">
          <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
            <TrendingUp className="w-3.5 h-3.5 stroke-[1.75]" />+{solvedLast3Days}
          </span>
          <span>nos últimos 3 dias</span>
        </div>
      </div>

      {/* 2. Problemas Estrela */}
      <div className="bg-surface px-[18px] py-4 rounded-card border border-border flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
          <span>Problemas Estrela</span>
          <Star className="w-[15px] h-[15px] text-icon-muted stroke-[1.75]" />
        </div>
        <div className="text-[26px] font-semibold text-text-main tracking-[-0.03em] leading-none tabular-nums">
          {starCount}
        </div>
        <div className="text-[11.5px] text-text-muted tabular-nums">
          {pendingReviewsCount} {pendingReviewsCount === 1 ? 'pendente de revisão' : 'pendentes de revisão'}
        </div>
      </div>

      {/* 3. Assuntos Estudados */}
      <div className="bg-surface px-[18px] py-4 rounded-card border border-border flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
          <span>Assuntos estudados</span>
          <BookOpen className="w-[15px] h-[15px] text-icon-muted stroke-[1.75]" />
        </div>
        <div className="text-[26px] font-semibold text-text-main tracking-[-0.03em] leading-none tabular-nums">
          {topicsStudied}
        </div>
        <div className="text-[11.5px] text-text-muted">
          Em {areas.length} áreas de estudo
        </div>
      </div>

      {/* 4. Meta Global */}
      <div className="bg-surface px-[18px] py-4 rounded-card border border-border flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
          <span>Meta global</span>
          <Target className="w-[15px] h-[15px] text-icon-muted stroke-[1.75]" />
        </div>
        <div className="text-[26px] font-semibold text-text-main tracking-[-0.03em] leading-none tabular-nums">
          {completionRate}%
        </div>
        <div className="space-y-1.5">
          <div className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-600 dark:bg-brand-500 transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <div className="text-[11.5px] text-text-muted tabular-nums">
            {totalSolved} de {userMeta} problemas
          </div>
        </div>
      </div>
    </div>
  );
};
