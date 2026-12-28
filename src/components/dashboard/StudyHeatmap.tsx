import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const StudyHeatmap: React.FC = () => {
  const { activityData, problems } = useApp();

  const activityMap = useMemo(() => {
    const map = new Map<string, number>();

    activityData.forEach((d) => {
      map.set(d.date, d.count);
    });

    const solvedCountByDate = new Map<string, number>();
    problems
      .filter((p) => p.status === 'Resolvido' && p.dataResolucao)
      .forEach((p) => {
        solvedCountByDate.set(p.dataResolucao, (solvedCountByDate.get(p.dataResolucao) || 0) + 1);
      });

    solvedCountByDate.forEach((realCount, dateStr) => {
      const current = map.get(dateStr) || 0;
      map.set(dateStr, Math.max(current, realCount));
    });

    return map;
  }, [activityData, problems]);

  const { maxYear, maxMonth, availableYears } = useMemo(() => {
    const now = new Date();
    let maxY = now.getFullYear();
    let maxM = now.getMonth() + 1;

    const yearsSet = new Set<number>();
    yearsSet.add(maxY);

    activityMap.forEach((_, dateStr) => {
      const [yStr, mStr] = dateStr.split('-');
      const y = parseInt(yStr, 10);
      const m = parseInt(mStr, 10);
      if (!isNaN(y)) {
        yearsSet.add(y);
        if (y > maxY || (y === maxY && m > maxM)) {
          maxY = y;
          maxM = m;
        }
      }
    });

    const yearsList = Array.from(yearsSet).filter((y) => y <= maxY).sort((a, b) => b - a);
    return { maxYear: maxY, maxMonth: maxM, availableYears: yearsList };
  }, [activityMap]);

  const defaultYear = availableYears[0] || maxYear;
  const defaultMonth = useMemo(() => {
    const datesInYear = Array.from(activityMap.keys())
      .filter((d) => d.startsWith(`${defaultYear}-`))
      .sort();
    if (datesInYear.length > 0) {
      const latest = datesInYear[datesInYear.length - 1];
      const m = parseInt(latest.split('-')[1], 10);
      return Math.min(m, maxMonth);
    }
    return maxMonth;
  }, [activityMap, defaultYear, maxMonth]);

  const [viewMode, setViewMode] = useState<'mes' | 'ano'>('mes');
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(defaultMonth);

  const isAtMaxMonth = selectedYear >= maxYear && selectedMonth >= maxMonth;

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  const monthShortNames = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
  ];

  const getCellStyle = (count: number): string => {
    if (count === 0) {
      return 'bg-[var(--hm-0)] border-[var(--hm-0-border)] text-text-muted';
    }
    if (count === 1) {
      return 'bg-[var(--hm-1)] border-transparent text-emerald-950 dark:text-emerald-100';
    }
    if (count === 2) {
      return 'bg-[var(--hm-2)] border-transparent text-emerald-950 dark:text-emerald-100';
    }
    if (count === 3) {
      return 'bg-[var(--hm-3)] border-transparent text-white';
    }
    return 'bg-[var(--hm-4)] border-transparent text-white dark:text-[#0B1910]';
  };

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isAtMaxMonth) return;
    if (selectedMonth === 12) {
      if (selectedYear + 1 <= maxYear) {
        setSelectedMonth(1);
        setSelectedYear((y) => y + 1);
      }
    } else if (selectedYear < maxYear || selectedMonth + 1 <= maxMonth) {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleYearChange = (newYear: number) => {
    setSelectedYear(newYear);
    if (newYear >= maxYear && selectedMonth > maxMonth) {
      setSelectedMonth(maxMonth);
    }
  };

  const monthCalendarData = useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
    const firstDayOfWeek = new Date(selectedYear, selectedMonth - 1, 1).getDay();
    const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

    let solvedInMonth = 0;
    let activeDaysInMonth = 0;

    const days: { dayNum: number; dateStr: string; count: number }[] = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const monthStr = String(selectedMonth).padStart(2, '0');
      const dayStr = String(day).padStart(2, '0');
      const dateStr = `${selectedYear}-${monthStr}-${dayStr}`;
      const count = activityMap.get(dateStr) || 0;

      if (count > 0) {
        activeDaysInMonth++;
        solvedInMonth += count;
      }

      days.push({ dayNum: day, dateStr, count });
    }

    return { startOffset, days, solvedInMonth, activeDaysInMonth };
  }, [selectedYear, selectedMonth, activityMap]);

  const yearCalendarData = useMemo(() => {
    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear, 11, 31);

    const startDay = startDate.getDay();
    const startDiff = startDay === 0 ? -6 : 1 - startDay;
    const current = new Date(startDate);
    current.setDate(current.getDate() + startDiff);

    const weeks: { date: string; count: number; inYear: boolean }[][] = [];
    let currentWeek: { date: string; count: number; inYear: boolean }[] = [];

    let solvedInYear = 0;
    let activeDaysInYear = 0;

    while (current <= endDate || currentWeek.length > 0) {
      const y = current.getFullYear();
      const m = String(current.getMonth() + 1).padStart(2, '0');
      const d = String(current.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${d}`;
      const inYear = y === selectedYear;
      const count = inYear ? activityMap.get(dateStr) || 0 : 0;

      if (inYear && count > 0) {
        activeDaysInYear++;
        solvedInYear += count;
      }

      currentWeek.push({ date: dateStr, count, inYear });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
        if (current > endDate) break;
      }

      current.setDate(current.getDate() + 1);
    }

    return { weeks, solvedInYear, activeDaysInYear };
  }, [selectedYear, activityMap]);

  const totalSolvedGlobal = useMemo(() => {
    let sum = 0;
    activityMap.forEach((c) => {
      sum += c;
    });
    const fromProblems = problems.filter((p) => p.status === 'Resolvido').length;
    return Math.max(sum, fromProblems);
  }, [activityMap, problems]);

  const weekDayLabels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

  return (
    <div className="bg-surface p-5 rounded-card border border-border flex flex-col justify-between">
      <div>
        {/* Cabeçalho */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-text-main tracking-[-0.01em]">
              Mapa de consistência
            </h3>
            <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-text-secondary text-[11.5px] font-medium tabular-nums">
              {viewMode === 'mes'
                ? `${monthCalendarData.activeDaysInMonth} dias ativos`
                : `${yearCalendarData.activeDaysInYear} dias ativos em ${selectedYear}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {availableYears.length > 1 && (
              <select
                value={selectedYear}
                onChange={(e) => handleYearChange(Number(e.target.value))}
                className="h-7 px-2 rounded-lg border border-border text-xs font-medium text-text-secondary bg-surface focus:outline-none focus:border-brand-600 cursor-pointer tabular-nums"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex items-center bg-surface-subtle p-0.5 rounded-lg gap-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode('mes')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  viewMode === 'mes'
                    ? 'bg-surface text-text-main shadow-subtle'
                    : 'text-text-secondary hover:text-text-main'
                }`}
              >
                Mês
              </button>
              <button
                type="button"
                onClick={() => setViewMode('ano')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  viewMode === 'ano'
                    ? 'bg-surface text-text-main shadow-subtle'
                    : 'text-text-secondary hover:text-text-main'
                }`}
              >
                Ano
              </button>
            </div>
          </div>
        </div>

        {/* Visão Mês */}
        {viewMode === 'mes' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-3 flex-wrap pb-3.5 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="w-7 h-7 rounded-lg border border-border hover:bg-surface-subtle text-icon-default hover:text-text-main flex items-center justify-center transition-colors shrink-0"
                  title="Mês anterior"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
                </button>

                <div className="min-w-[162px] text-center text-[13px] font-semibold text-text-main tabular-nums">
                  {monthNames[selectedMonth - 1]} {selectedYear}{' '}
                  <span className="font-normal text-text-muted">
                    ({monthCalendarData.solvedInMonth})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleNextMonth}
                  disabled={isAtMaxMonth}
                  className={`w-7 h-7 rounded-lg border border-border flex items-center justify-center transition-colors shrink-0 ${
                    isAtMaxMonth
                      ? 'opacity-30 cursor-not-allowed text-icon-muted'
                      : 'hover:bg-surface-subtle text-icon-default hover:text-text-main'
                  }`}
                  title={isAtMaxMonth ? 'Limite do mês atual atingido' : 'Próximo mês'}
                >
                  <ChevronRight className="w-4 h-4 stroke-[1.75]" />
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-0.5 flex-wrap">
                {monthShortNames.map((mShort, idx) => {
                  const mNum = idx + 1;
                  const isCurrent = mNum === selectedMonth;
                  const isMonthDisabled = selectedYear >= maxYear && mNum > maxMonth;

                  return (
                    <button
                      key={mShort}
                      type="button"
                      disabled={isMonthDisabled}
                      onClick={() => !isMonthDisabled && setSelectedMonth(mNum)}
                      className={`px-2 py-1 rounded-md text-[11px] transition-colors ${
                        isMonthDisabled
                          ? 'opacity-30 cursor-not-allowed text-text-muted'
                          : isCurrent
                          ? 'bg-text-main text-surface font-semibold'
                          : 'text-text-muted hover:bg-surface-subtle hover:text-text-main font-medium'
                      }`}
                    >
                      {mShort}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="min-w-[460px]">
                <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-[10.5px] font-medium text-text-muted">
                  {weekDayLabels.map((wd) => (
                    <div key={wd} className="py-0.5">
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: monthCalendarData.startOffset }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="h-10" />
                  ))}

                  {monthCalendarData.days.map((day) => (
                    <div
                      key={day.dateStr}
                      title={`${day.dateStr}: ${day.count} problema${day.count !== 1 ? 's' : ''} resolvido${day.count !== 1 ? 's' : ''}`}
                      className={`h-10 rounded-[7px] px-2 py-1.5 border flex flex-col justify-between text-[10.5px] select-none transition-transform hover:-translate-y-[1px] ${getCellStyle(
                        day.count
                      )}`}
                    >
                      <span className="leading-none tabular-nums opacity-85">{day.dayNum}</span>
                      {day.count > 0 ? (
                        <span className="leading-none text-right font-semibold tabular-nums">
                          {day.count}
                        </span>
                      ) : (
                        <span className="h-2" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Visão Anual */}
        {viewMode === 'ano' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-border-subtle">
              <div className="text-[13px] font-semibold text-text-main tabular-nums">
                {selectedYear}{' '}
                <span className="font-normal text-xs text-text-muted">
                  ({yearCalendarData.solvedInYear} problemas em {yearCalendarData.activeDaysInYear} dias ativos)
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-0.5">
                {monthShortNames.map((mShort, idx) => {
                  const mNum = idx + 1;
                  const isMonthDisabled = selectedYear >= maxYear && mNum > maxMonth;
                  return (
                    <button
                      key={mShort}
                      type="button"
                      disabled={isMonthDisabled}
                      onClick={() => {
                        if (!isMonthDisabled) {
                          setSelectedMonth(mNum);
                          setViewMode('mes');
                        }
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10.5px] font-medium transition-colors ${
                        isMonthDisabled
                          ? 'opacity-30 cursor-not-allowed text-text-muted'
                          : 'text-text-muted hover:text-text-main hover:bg-surface-subtle'
                      }`}
                    >
                      {mShort}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="min-w-[720px]">
                <div className="flex justify-between text-[11px] text-text-muted px-0.5 mb-2">
                  {monthShortNames.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>

                <div className="flex gap-[3px] justify-between">
                  {yearCalendarData.weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-[3px]">
                      {week.map((day) => (
                        <div
                          key={day.date}
                          title={`${day.date}: ${day.count} problema${day.count !== 1 ? 's' : ''}`}
                          className={`w-[11px] h-[11px] rounded-[2.5px] border ${
                            !day.inYear
                              ? 'opacity-0 pointer-events-none border-transparent'
                              : getCellStyle(day.count)
                          }`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rodapé + Legenda */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-3.5 mt-3.5 border-t border-border-subtle">
        <span className="text-text-secondary tabular-nums">
          <strong className="font-semibold text-text-main">{totalSolvedGlobal} problemas</strong> resolvidos na jornada
        </span>

        <div className="flex items-center gap-1.5 text-text-muted text-[11px]">
          <span>Menos</span>
          <span className="w-[11px] h-[11px] rounded-[2.5px] bg-[var(--hm-0)] border border-[var(--hm-0-border)]" />
          <span className="w-[11px] h-[11px] rounded-[2.5px] bg-[var(--hm-1)]" />
          <span className="w-[11px] h-[11px] rounded-[2.5px] bg-[var(--hm-2)]" />
          <span className="w-[11px] h-[11px] rounded-[2.5px] bg-[var(--hm-3)]" />
          <span className="w-[11px] h-[11px] rounded-[2.5px] bg-[var(--hm-4)]" />
          <span>Mais</span>
        </div>
      </div>
    </div>
  );
};
