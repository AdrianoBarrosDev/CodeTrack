import React from 'react';
import { Calendar, Plus } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getFullCurrentDatePtBR } from '../utils/helpers';
import { StatCards } from '../components/dashboard/StatCards';
import { AreaProgress } from '../components/dashboard/AreaProgress';
import { ActivityChartCard } from '../components/dashboard/ActivityChartCard';
import { RecentActivityTable } from '../components/dashboard/RecentActivityTable';
import { ReviewProblemsCard } from '../components/dashboard/ReviewProblemsCard';
import { StudyHeatmap } from '../components/dashboard/StudyHeatmap';

export const Dashboard: React.FC = () => {
  const { user, openAddProblem } = useApp();
  const firstName = user.nome ? user.nome.split(' ')[0] : 'Estudante';

  return (
    <div className="space-y-5">
      {/* Cabeçalho minimalista */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-text-muted mb-1">
            <Calendar className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
            <span>{getFullCurrentDatePtBR()}</span>
          </div>
          <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
            Olá, {firstName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => openAddProblem()}
          className="self-start sm:self-auto h-[34px] px-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-[12.5px] inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>Adicionar problema</span>
        </button>
      </div>

      {/* 4 Indicadores */}
      <StatCards />

      {/* Progresso por área + Atividade de estudos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AreaProgress />
        <ActivityChartCard />
      </div>

      {/* Atividade recente + Para revisar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <RecentActivityTable />
        </div>
        <div className="lg:col-span-5">
          <ReviewProblemsCard />
        </div>
      </div>

      {/* Mapa de consistência */}
      <StudyHeatmap />
    </div>
  );
};
