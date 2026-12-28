import React, { useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  CheckCircle2,
  Star,
  RotateCw,
  BarChart2,
  Settings,
  Code2,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getReviewStatus } from '../../utils/helpers';

interface SidebarProps {
  isMobile?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobile = false }) => {
  const { user, problems, topics } = useApp();
  const navigate = useNavigate();

  const totalSolved = useMemo(
    () => problems.filter((p) => p.status === 'Resolvido').length,
    [problems]
  );

  const starCount = useMemo(
    () => problems.filter((p) => p.isStar).length,
    [problems]
  );

  const pendingReviewsCount = useMemo(
    () =>
      problems.filter((p) => {
        if (!p.isStar) return false;
        const st = getReviewStatus(p).type;
        return st === 'pendente' || st === 'hoje' || st === 'nunca';
      }).length,
    [problems]
  );

  const studyItems = [
    { name: 'Visão geral', path: '/', icon: LayoutDashboard },
    { name: 'Meus assuntos', path: '/assuntos', icon: BookOpen, count: topics.length },
    { name: 'Problemas resolvidos', path: '/problemas', icon: CheckCircle2, count: totalSolved },
    { name: 'Problemas Estrela', path: '/estrelas', icon: Star, count: starCount },
    {
      name: 'Revisões',
      path: '/revisoes',
      icon: RotateCw,
      count: pendingReviewsCount,
      alertDot: pendingReviewsCount > 0,
    },
  ];

  const systemItems = [
    { name: 'Estatísticas', path: '/estatisticas', icon: BarChart2 },
    { name: 'Configurações', path: '/configuracoes', icon: Settings },
  ];

  const initials = user.nome
    ? user.nome
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'JD';

  const renderNavLink = (item: {
    name: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    alertDot?: boolean;
  }) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) =>
          `flex items-center justify-between px-2.5 py-[7px] rounded-lg text-[13px] transition-colors ${
            isActive
              ? 'bg-surface-active text-brand-600 dark:text-brand-400 font-semibold'
              : 'text-text-secondary font-medium hover:text-text-main hover:bg-surface-hover'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={`w-4 h-4 shrink-0 stroke-[1.75] transition-colors ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-icon-muted group-hover:text-icon-strong'
                }`}
              />
              <span className="truncate">{item.name}</span>
            </div>
            {item.count !== undefined && (
              <span
                className={`text-[11px] font-medium tabular-nums inline-flex items-center gap-1.5 ${
                  isActive ? 'text-brand-600 dark:text-brand-400' : 'text-text-muted'
                }`}
              >
                {item.alertDot && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 dark:bg-rose-400 shrink-0" />
                )}
                <span>{item.count}</span>
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside
      className={`w-[236px] bg-surface border-r border-border flex flex-col justify-between select-none z-20 ${
        isMobile ? 'h-full w-full' : 'h-screen fixed left-0 top-0 bottom-0'
      }`}
    >
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Logo Header (56px alinhado com a topbar) */}
        <div className="h-14 flex items-center gap-2.5 px-[18px] border-b border-border-subtle shrink-0">
          <div className="w-7 h-7 rounded-lg bg-brand-600 dark:bg-brand-500 flex items-center justify-center text-white">
            <Code2 className="w-[17px] h-[17px] stroke-[2]" />
          </div>
          <span className="font-bold text-[15px] tracking-tight text-text-main">
            Code<span className="text-brand-600 dark:text-brand-400">Track</span>
          </span>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 px-2.5 py-4" aria-label="Navegação principal">
          <div>
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-text-muted">
              Estudos
            </p>
            <div className="space-y-0.5">{studyItems.map(renderNavLink)}</div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-border-subtle">
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-text-muted">
              Análise &amp; Sistema
            </p>
            <div className="space-y-0.5">{systemItems.map(renderNavLink)}</div>
          </div>
        </nav>
      </div>

      {/* Footer: Perfil único (sem avatar duplicado no header nem card motivacional) */}
      <div className="p-2.5 border-t border-border-subtle shrink-0">
        <button
          type="button"
          onClick={() => navigate('/configuracoes')}
          title="Abrir perfil e configurações"
          className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-hover transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-surface-subtle border border-border text-text-secondary font-semibold flex items-center justify-center text-[11px] shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-text-main leading-tight truncate">
                {user.nome}
              </div>
              <div className="text-[11px] text-text-muted leading-tight mt-0.5 truncate">
                {user.cargo}
              </div>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-icon-muted shrink-0 stroke-[1.75]" />
        </button>
      </div>
    </aside>
  );
};
