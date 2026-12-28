import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Menu, Sun, Moon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getAreaColor } from '../../utils/helpers';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const location = useLocation();
  const { openSearch, theme, toggleTheme, topics, areas } = useApp();

  const renderBreadcrumb = () => {
    const path = location.pathname;

    if (path.startsWith('/assuntos/')) {
      const topicId = path.replace('/assuntos/', '');
      const topic = topics.find((t) => t.id === topicId);
      const area = areas.find((a) => a.id === topic?.areaId);

      return (
        <div className="flex items-center gap-1.5 text-[13px] text-text-muted min-w-0 truncate">
          <Link
            to="/assuntos"
            className="hover:text-text-main transition-colors shrink-0"
          >
            Meus assuntos
          </Link>
          {area && (
            <>
              <span>/</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 truncate">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: getAreaColor(area.cor) }}
                />
                <span className="truncate">{area.nome}</span>
              </span>
            </>
          )}
          <span>/</span>
          <span className="font-semibold text-text-main truncate">
            {topic ? topic.nome : 'Detalhes do tópico'}
          </span>
        </div>
      );
    }

    const titles: Record<string, string> = {
      '/': 'Visão geral',
      '/assuntos': 'Meus assuntos',
      '/problemas': 'Problemas resolvidos',
      '/estrelas': 'Problemas Estrela',
      '/revisoes': 'Revisões',
      '/estatisticas': 'Estatísticas',
      '/configuracoes': 'Configurações',
    };

    return (
      <span className="text-[13px] font-semibold text-text-main truncate">
        {titles[path] || 'Visão geral'}
      </span>
    );
  };

  return (
    <header className="h-14 bg-surface border-b border-border px-4 sm:px-7 flex items-center justify-between gap-4 sticky top-0 z-10">
      <div className="flex items-center gap-2.5 min-w-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="w-8 h-8 rounded-lg text-icon-default hover:text-text-main hover:bg-surface-subtle flex items-center justify-center lg:hidden shrink-0 transition-colors"
            aria-label="Abrir menu"
          >
            <Menu className="w-[18px] h-[18px] stroke-[1.75]" />
          </button>
        )}
        {renderBreadcrumb()}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Busca compacta no mobile */}
        <button
          type="button"
          onClick={openSearch}
          className="w-8 h-8 rounded-lg text-icon-default hover:text-text-main hover:bg-surface-subtle border border-border flex items-center justify-center sm:hidden transition-colors"
          aria-label="Buscar problemas e assuntos"
        >
          <Search className="w-4 h-4 stroke-[1.75]" />
        </button>

        {/* Barra de busca limpa (Desktop / Tablet) */}
        <button
          type="button"
          onClick={openSearch}
          className="hidden sm:flex items-center justify-between gap-3 h-8 px-2.5 bg-background-alt hover:border-border-strong border border-border rounded-lg text-[12.5px] text-text-muted hover:text-text-secondary transition-colors w-56 md:w-64"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-icon-muted stroke-[1.75]" />
            <span>Buscar...</span>
          </span>
          <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-text-muted bg-surface border border-border rounded">
            ⌘ K
          </kbd>
        </button>

        {/* Alternador de tema monocromático padronizado */}
        <button
          type="button"
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg text-icon-default hover:text-text-main hover:bg-surface-subtle flex items-center justify-center transition-colors"
          title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 stroke-[1.75]" />
          ) : (
            <Moon className="w-4 h-4 stroke-[1.75]" />
          )}
        </button>
      </div>
    </header>
  );
};
