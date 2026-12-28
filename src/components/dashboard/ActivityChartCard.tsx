import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const ActivityChartCard: React.FC = () => {
  const { problems, theme } = useApp();
  const [viewMode, setViewMode] = useState<'Semana' | 'Mês'>('Semana');

  const baseDate = useMemo(() => {
    const solvedDates = problems
      .filter((p) => p.status === 'Resolvido' && p.dataResolucao)
      .map((p) => p.dataResolucao)
      .sort();
    const latestProblemDate = solvedDates.length > 0 ? solvedDates[solvedDates.length - 1] : null;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const refStr = latestProblemDate && latestProblemDate > todayStr ? latestProblemDate : todayStr;
    const [y, m, d] = refStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }, [problems]);

  const { weekData, weekTotal, weekActiveDays } = useMemo(() => {
    const current = new Date(baseDate);
    const dayOfWeek = current.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(current);
    monday.setDate(current.getDate() + diffToMonday);

    const daysLabels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const data: { day: string; date: string; problemas: number }[] = [];

    let total = 0;
    let activeDays = 0;

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];

      const count = problems.filter(
        (p) => p.status === 'Resolvido' && p.dataResolucao === dateStr
      ).length;

      data.push({
        day: daysLabels[i],
        date: dateStr,
        problemas: count,
      });

      total += count;
      if (count > 0) activeDays++;
    }

    return { weekData: data, weekTotal: total, weekActiveDays: activeDays };
  }, [problems, baseDate]);

  const { monthData, monthTotal, monthActiveDays } = useMemo(() => {
    const data: { day: string; problemas: number }[] = [];
    let total = 0;
    let activeDaysCount = 0;

    for (let w = 3; w >= 0; w--) {
      let weekCount = 0;
      for (let d = 0; d < 7; d++) {
        const dateObj = new Date(baseDate);
        dateObj.setDate(baseDate.getDate() - (w * 7 + (6 - d)));
        const dateStr = dateObj.toISOString().split('T')[0];

        const count = problems.filter(
          (p) => p.status === 'Resolvido' && p.dataResolucao === dateStr
        ).length;

        weekCount += count;
        if (count > 0) activeDaysCount++;
      }
      data.push({
        day: `Sem ${4 - w}`,
        problemas: weekCount,
      });
      total += weekCount;
    }

    return { monthData: data, monthTotal: total, monthActiveDays: activeDaysCount };
  }, [problems, baseDate]);

  const currentData = viewMode === 'Semana' ? weekData : monthData;
  const currentTotal = viewMode === 'Semana' ? weekTotal : monthTotal;
  const currentActiveDays = viewMode === 'Semana' ? weekActiveDays : monthActiveDays;

  return (
    <div className="bg-surface p-5 rounded-card border border-border flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em]">
            Atividade de estudos
          </h3>

          {/* Segmented Control Minimalista */}
          <div className="inline-flex items-center bg-surface-subtle p-0.5 rounded-lg gap-0.5 text-xs font-medium">
            {(['Semana', 'Mês'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  viewMode === mode
                    ? 'bg-surface text-text-main shadow-subtle'
                    : 'text-text-secondary hover:text-text-main'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Gráfico */}
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={currentData} margin={{ top: 12, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={theme === 'dark' ? '#232323' : '#F1F5F9'}
              />
              <XAxis
                dataKey="day"
                tick={{ fill: theme === 'dark' ? '#737373' : '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: theme === 'dark' ? '#737373' : '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.03)' }}
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#252525' : '#0F172A',
                  borderRadius: '8px',
                  border: theme === 'dark' ? '1px solid #3D3D3D' : 'none',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  padding: '6px 10px',
                }}
                formatter={(value: unknown) => [
                  `${value} problema${Number(value) !== 1 ? 's' : ''}`,
                  'Resolvidos',
                ]}
              />
              <Bar
                dataKey="problemas"
                fill={theme === 'dark' ? '#6366F1' : '#4F46E5'}
                radius={[5, 5, 2, 2]}
                maxBarSize={30}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rodapé dinâmico */}
      <div className="pt-3.5 mt-3 border-t border-border-subtle flex items-center justify-between text-xs tabular-nums">
        <span className="text-text-secondary">
          <strong className="font-semibold text-text-main">
            {currentTotal} problema{currentTotal !== 1 ? 's' : ''}
          </strong>{' '}
          {viewMode === 'Semana' ? 'nesta semana' : 'nas últimas 4 semanas'}
        </span>
        <span className="font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5 stroke-[1.75]" />
          {currentActiveDays} dia{currentActiveDays !== 1 ? 's' : ''} ativo{currentActiveDays !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
};
