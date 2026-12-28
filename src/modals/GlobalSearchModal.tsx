import React, { useState, useEffect } from 'react';
import { Search, Star, BookOpen, ExternalLink, RotateCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { getAreaColor, sanitizeUrl } from '../utils/helpers';

export const GlobalSearchModal: React.FC = () => {
  const { isSearchOpen, closeSearch, problems, topics, areas, openReviewModal } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleClose = () => {
    setQuery('');
    closeSearch();
  };

  useEffect(() => {
    if (!isSearchOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuery('');
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, closeSearch]);

  if (!isSearchOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const filteredTopics = trimmed
    ? topics.filter((t) => t.nome.toLowerCase().includes(trimmed)).slice(0, 4)
    : [];

  const filteredProblems = trimmed
    ? problems
        .filter(
          (p) =>
            p.nome.toLowerCase().includes(trimmed) ||
            p.plataforma.toLowerCase().includes(trimmed) ||
            p.conceitoPrincipal?.toLowerCase().includes(trimmed)
        )
        .slice(0, 8)
    : [];

  const handleSelectTopic = (topicId: string) => {
    navigate(`/assuntos/${topicId}`);
    handleClose();
  };

  const handleOpenProblemLink = (url: string) => {
    const safeUrl = sanitizeUrl(url);
    if (safeUrl !== '#') {
      window.open(safeUrl, '_blank', 'noopener,noreferrer');
    }
    handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-surface rounded-[14px] shadow-modal max-w-[560px] w-full border border-border overflow-hidden flex flex-col">
        {/* Input */}
        <div className="px-4 py-3 border-b border-border-subtle flex items-center gap-2.5">
          <Search className="w-4 h-4 text-icon-muted stroke-[1.75] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Buscar problemas, tópicos, conceitos ou plataformas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-[13.5px] text-text-main placeholder:text-text-muted focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-text-muted bg-background-alt border border-border rounded">
            ESC
          </kbd>
        </div>

        {/* Resultados */}
        <div className="max-h-[56vh] overflow-y-auto p-3 space-y-3">
          {trimmed === '' ? (
            <div className="text-center py-8 text-xs text-text-muted">
              Digite para pesquisar entre {problems.length} problemas e {topics.length} tópicos.
            </div>
          ) : filteredProblems.length === 0 && filteredTopics.length === 0 ? (
            <div className="text-center py-8 text-xs text-text-muted">
              Nenhum resultado para &quot;{query}&quot;.
            </div>
          ) : (
            <>
              {filteredTopics.length > 0 && (
                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-text-muted px-2 pb-1.5">
                    Tópicos
                  </div>
                  <div className="space-y-0.5">
                    {filteredTopics.map((t) => {
                      const area = areas.find((a) => a.id === t.areaId);
                      const areaColor = getAreaColor(area?.cor);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectTopic(t.id)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-surface-hover transition-colors text-left"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <BookOpen className="w-4 h-4 text-icon-muted stroke-[1.75] shrink-0" />
                            <span className="text-[13px] font-medium text-text-main truncate">
                              {t.nome}
                            </span>
                          </span>
                          {area && (
                            <span className="text-[11px] text-text-muted inline-flex items-center gap-1.5 shrink-0">
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: areaColor }}
                              />
                              <span>{area.nome}</span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {filteredProblems.length > 0 && (
                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-text-muted px-2 pb-1.5">
                    Problemas
                  </div>
                  <div className="space-y-0.5">
                    {filteredProblems.map((p) => {
                      const topic = topics.find((t) => t.id === p.topicId);
                      const area = areas.find((a) => a.id === topic?.areaId);
                      const areaColor = getAreaColor(area?.cor);
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg hover:bg-surface-hover transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Star
                              className={`w-[15px] h-[15px] stroke-[1.75] shrink-0 ${
                                p.isStar
                                  ? 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400'
                                  : 'text-icon-muted'
                              }`}
                            />
                            <div className="min-w-0">
                              <div className="text-[13px] font-medium text-text-main truncate">
                                {p.nome}
                              </div>
                              <div className="text-[11px] text-text-muted flex items-center gap-1.5">
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: areaColor }}
                                />
                                <span className="truncate">
                                  {topic?.nome} · {p.plataforma}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {p.isStar && (
                              <button
                                type="button"
                                onClick={() => {
                                  handleClose();
                                  openReviewModal(p);
                                }}
                                className="h-7 px-2 rounded-md border border-border hover:border-border-strong bg-surface text-[11.5px] font-medium text-text-secondary hover:text-text-main inline-flex items-center gap-1 transition-colors"
                              >
                                <RotateCw className="w-3 h-3 stroke-[1.75]" />
                                <span>Revisar</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleOpenProblemLink(p.url)}
                              className="w-7 h-7 rounded-md text-icon-default hover:text-text-main hover:bg-surface-subtle inline-flex items-center justify-center transition-colors"
                              title="Abrir enunciado"
                            >
                              <ExternalLink className="w-3.5 h-3.5 stroke-[1.75]" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
