import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Star, CheckCircle2, Flame, BookOpen } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getAreaColor } from '../utils/helpers';
import { StudyHeatmap } from '../components/dashboard/StudyHeatmap';

export const Statistics: React.FC = () => {
  const { problems, topics, areas, activityData } = useApp();
  const navigate = useNavigate();

  const totalSolved = problems.filter((p) => p.status === 'Resolvido').length;
  const starCount = problems.filter((p) => p.isStar).length;
  const activeDays = activityData.filter((d) => d.count > 0).length;

  const solvedDates = problems
    .filter((p) => p.status === 'Resolvido' && p.dataResolucao)
    .map((p) => p.dataResolucao)
    .sort();
  const firstDateStr = solvedDates.length > 0 ? solvedDates[0] : null;
  const lastDateStr = solvedDates.length > 0 ? solvedDates[solvedDates.length - 1] : null;

  let totalWeeks = 1;
  if (firstDateStr && lastDateStr) {
    const d1 = new Date(firstDateStr);
    const d2 = new Date(lastDateStr);
    const diffDays = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24)));
    totalWeeks = Math.max(1, Math.ceil(diffDays / 7));
  }
  const avgPerWeek = (totalSolved / totalWeeks).toFixed(1);

  const topicsStudied = new Set(
    problems.filter((p) => p.status === 'Resolvido').map((p) => p.topicId)
  ).size;

  const areaDistribution = areas.map((area) => {
    const areaTopicIds = topics.filter((t) => t.areaId === area.id).map((t) => t.id);
    const count = problems.filter(
      (p) => areaTopicIds.includes(p.topicId) && p.status === 'Resolvido'
    ).length;
    return {
      id: area.id,
      name: area.nome,
      problemas: count,
      color: getAreaColor(area.cor),
    };
  });

  const maxAreaSolved = Math.max(...areaDistribution.map((a) => a.problemas), 1);
  const totalDistSolved = areaDistribution.reduce((sum, a) => sum + a.problemas, 0);

  // Fatias do Donut SVG com cores harmônicas das áreas
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const donutSlices = areaDistribution.reduce<
    Array<(typeof areaDistribution)[number] & { dashArray: string; dashOffset: number; nextAcc: number }>
  >((accList, item) => {
    const prevAcc = accList.length > 0 ? accList[accList.length - 1].nextAcc : 0;
    const length = totalDistSolved > 0 ? (item.problemas / totalDistSolved) * circumference : 0;
    const dashArray = `${Math.max(0, length - 2)} ${circumference}`;
    const dashOffset = -prevAcc;
    accList.push({ ...item, dashArray, dashOffset, nextAcc: prevAcc + length });
    return accList;
  }, []);

  const topicsWithCount = topics
    .map((topic) => {
      const count = problems.filter(
        (p) => p.topicId === topic.id && p.status === 'Resolvido'
      ).length;
      const area = areas.find((a) => a.id === topic.areaId);
      return {
        ...topic,
        areaName: area?.nome || '',
        areaColor: getAreaColor(area?.cor),
        solvedCount: count,
      };
    })
    .sort((a, b) => b.solvedCount - a.solvedCount);

  const topTopics = topicsWithCount.slice(0, 5);
  const leastStudiedTopics = [...topicsWithCount].reverse().slice(0, 4);

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
          Estatísticas
        </h1>
        <p className="text-[13px] text-text-secondary mt-1">
          Ritmo de estudo, distribuição por área e oportunidades de foco.
        </p>
      </div>

      {/* Faixa unificada de 5 KPIs monocromáticos */}
      <section className="bg-surface border border-border rounded-card overflow-hidden grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle">
        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Total resolvidos</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {totalSolved}
          </div>
        </div>

        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Problemas Estrela</span>
            <Star className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {starCount}
          </div>
        </div>

        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Dias ativos</span>
            <Flame className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {activeDays}
          </div>
        </div>

        <div className="px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Média semanal</span>
            <TrendingUp className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {avgPerWeek}
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 px-[18px] py-4 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-text-muted">
            <span>Assuntos ativos</span>
            <BookOpen className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
          </div>
          <div className="text-[22px] font-semibold text-text-main tracking-[-0.025em] tabular-nums">
            {topicsStudied}
            <span className="text-xs font-normal text-text-muted ml-1">/ {topics.length}</span>
          </div>
        </div>
      </section>

      {/* Mapa de consistência */}
      <StudyHeatmap />

      {/* Gráficos: Barras Horizontais + Donut SVG com cores harmônicas das áreas */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-surface p-5 rounded-card border border-border">
          <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em] mb-4">
            Distribuição por área
          </h3>
          <div className="space-y-3">
            {areaDistribution.map((area) => {
              const barPct = Math.round((area.problemas / maxAreaSolved) * 100);
              const sharePct =
                totalDistSolved > 0 ? Math.round((area.problemas / totalDistSolved) * 100) : 0;

              return (
                <div
                  key={area.id}
                  className="grid grid-cols-[140px_1fr_72px] sm:grid-cols-[184px_1fr_76px] items-center gap-3"
                >
                  <span className="text-[12.5px] text-text-secondary inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: area.color }}
                    />
                    <span className="truncate">{area.name}</span>
                  </span>
                  <div className="h-2 bg-surface-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${barPct}%`, backgroundColor: area.color }}
                    />
                  </div>
                  <span className="text-right text-xs font-semibold text-text-main tabular-nums whitespace-nowrap">
                    {area.problemas}{' '}
                    <span className="font-normal text-text-muted">({sharePct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-surface p-5 rounded-card border border-border flex flex-col justify-between">
          <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em] mb-4">
            Equilíbrio de estudos
          </h3>
          <div className="flex items-center justify-center gap-7 flex-wrap py-2">
            <svg width="150" height="150" viewBox="0 0 150 150" className="shrink-0">
              {totalDistSolved === 0 ? (
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="var(--bg-subtle)"
                  strokeWidth="18"
                />
              ) : (
                donutSlices.map((slice) => (
                  <circle
                    key={slice.id}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth="18"
                    strokeDasharray={slice.dashArray}
                    strokeDashoffset={slice.dashOffset}
                    transform="rotate(-90 75 75)"
                  />
                ))
              )}
              <text
                x="75"
                y="72"
                textAnchor="middle"
                fill="var(--text-main)"
                fontSize="22"
                fontWeight="600"
                className="tabular-nums"
              >
                {totalDistSolved}
              </text>
              <text
                x="75"
                y="88"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="10.5"
              >
                problemas
              </text>
            </svg>

            <div className="space-y-2 min-w-[190px]">
              {areaDistribution.map((area) => {
                const sharePct =
                  totalDistSolved > 0 ? Math.round((area.problemas / totalDistSolved) * 100) : 0;
                return (
                  <div
                    key={area.id}
                    className="flex items-center justify-between gap-3 text-xs tabular-nums"
                  >
                    <span className="inline-flex items-center gap-2 text-text-secondary">
                      <span
                        className="w-2 h-2 rounded-[2px] shrink-0"
                        style={{ backgroundColor: area.color }}
                      />
                      <span>{area.name}</span>
                    </span>
                    <strong className="font-semibold text-text-main">{sharePct}%</strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Top Tópicos & Sugestões de Foco */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-surface p-5 rounded-card border border-border">
          <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em] mb-3">
            Tópicos mais praticados
          </h3>
          <div className="divide-y divide-border-subtle">
            {topTopics.map((topic, idx) => (
              <div
                key={topic.id}
                onClick={() => navigate(`/assuntos/${topic.id}`)}
                className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-[11.5px] font-semibold text-text-muted w-5 tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-text-main group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                      {topic.nome}
                    </div>
                    <div className="text-[11.5px] text-text-muted inline-flex items-center gap-1.5 mt-0.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: topic.areaColor }}
                      />
                      <span>{topic.areaName}</span>
                    </div>
                  </div>
                </div>
                <span className="text-[12.5px] font-semibold text-text-main tabular-nums shrink-0">
                  {topic.solvedCount} problemas
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface p-5 rounded-card border border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em]">
              Sugestões de foco
            </h3>
            <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-text-secondary text-[11px] font-medium">
              Menor volume
            </span>
          </div>
          <div className="divide-y divide-border-subtle">
            {leastStudiedTopics.map((topic) => {
              const target = topic.metaProblemas || 10;
              const pct = Math.min(100, Math.round((topic.solvedCount / target) * 100));
              return (
                <div
                  key={topic.id}
                  onClick={() => navigate(`/assuntos/${topic.id}`)}
                  className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-text-main group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors truncate">
                      {topic.nome}
                    </div>
                    <div className="text-[11.5px] text-text-muted inline-flex items-center gap-1.5 mt-0.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: topic.areaColor }}
                      />
                      <span>{topic.areaName}</span>
                    </div>
                  </div>

                  <div className="text-right min-w-[96px] shrink-0">
                    <div className="text-xs font-medium text-text-secondary tabular-nums">
                      {topic.solvedCount} / {target}
                    </div>
                    <div className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full opacity-85"
                        style={{ width: `${pct}%`, backgroundColor: topic.areaColor }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
