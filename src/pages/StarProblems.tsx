import React, { useState, useMemo } from 'react';
import { Star, Search, RotateCw, ExternalLink, AlertCircle } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatDatePtBR, getAreaColor, getReviewStatus, sanitizeUrl } from '../utils/helpers';

export const StarProblems: React.FC = () => {
  const { problems, topics, areas, openReviewModal, toggleStar } = useApp();

  const [search, setSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState('todas');
  const [selectedPlatform, setSelectedPlatform] = useState('todas');
  const [filterNeverReviewed, setFilterNeverReviewed] = useState(false);

  const starProblems = useMemo(() => problems.filter((p) => p.isStar), [problems]);

  const filteredStarProblems = useMemo(() => {
    return starProblems.filter((p) => {
      if (
        search.trim() &&
        !p.nome.toLowerCase().includes(search.toLowerCase()) &&
        !p.conceitoPrincipal?.toLowerCase().includes(search.toLowerCase()) &&
        !p.motivoEstrela?.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }

      if (selectedPlatform !== 'todas' && p.plataforma !== selectedPlatform) return false;

      if (selectedArea !== 'todas') {
        const topic = topics.find((t) => t.id === p.topicId);
        if (!topic || topic.areaId !== selectedArea) return false;
      }

      if (filterNeverReviewed && p.dataUltimaRevisao) return false;

      return true;
    });
  }, [starProblems, search, selectedPlatform, selectedArea, filterNeverReviewed, topics]);

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
            Problemas Estrela
          </h1>
          <p className="text-[13px] text-text-secondary mt-1">
            Coleção pessoal de exercícios clássicos e fundamentais para revisão contínua.
          </p>
        </div>

        <span className="self-start sm:self-auto h-[30px] px-3 rounded-lg bg-surface-subtle text-text-secondary text-xs font-medium inline-flex items-center gap-1.5 tabular-nums">
          <Star className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 stroke-[1.75]" />
          <span>{starProblems.length} referências</span>
        </span>
      </div>

      {/* Barra de filtros compacta */}
      <div className="bg-surface px-3.5 py-3 rounded-card border border-border flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[210px]">
          <Search className="w-[15px] h-[15px] text-icon-muted stroke-[1.75] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar por nome ou conceito principal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-[33px] pl-8 pr-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15 transition-colors"
          />
        </div>

        <select
          value={selectedArea}
          onChange={(e) => setSelectedArea(e.target.value)}
          className="h-[33px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
        >
          <option value="todas">Todas as áreas</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nome}
            </option>
          ))}
        </select>

        <select
          value={selectedPlatform}
          onChange={(e) => setSelectedPlatform(e.target.value)}
          className="h-[33px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
        >
          <option value="todas">Plataforma</option>
          <option value="CSES">CSES</option>
          <option value="Codeforces">Codeforces</option>
          <option value="AtCoder">AtCoder</option>
          <option value="Beecrowd">Beecrowd</option>
          <option value="LeetCode">LeetCode</option>
        </select>

        <button
          type="button"
          onClick={() => setFilterNeverReviewed(!filterNeverReviewed)}
          className={`h-[33px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
            filterNeverReviewed
              ? 'border-[var(--brand-border)] bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400'
              : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-main'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Nunca revisados</span>
        </button>

        <span className="ml-auto text-xs text-text-muted tabular-nums">
          {filteredStarProblems.length} de {starProblems.length}
        </span>
      </div>

      {/* Grid de Cards Limpos */}
      {filteredStarProblems.length === 0 ? (
        <div className="bg-surface rounded-card border border-border p-12 text-center">
          <Star className="w-6 h-6 text-icon-muted mx-auto mb-2 stroke-[1.75]" />
          <h3 className="text-sm font-semibold text-text-main">
            Nenhum Problema Estrela corresponde aos filtros
          </h3>
          <p className="text-xs text-text-muted mt-1">
            Ajuste a busca ou limpe os filtros selecionados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredStarProblems.map((problem) => {
            const topic = topics.find((t) => t.id === problem.topicId);
            const area = areas.find((a) => a.id === topic?.areaId);
            const areaColor = getAreaColor(area?.cor);
            const statusInfo = getReviewStatus(problem);

            return (
              <article
                key={problem.id}
                className="bg-surface rounded-card border border-border hover:border-border-strong p-5 flex flex-col justify-between gap-3.5 transition-colors"
              >
                <div className="space-y-3">
                  {/* Topo do Card */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleStar(problem.id)}
                        title="Remover estrela"
                        className="mt-0.5 shrink-0 transition-transform active:scale-90"
                      >
                        <Star className="w-[15px] h-[15px] text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 stroke-[1.75]" />
                      </button>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-text-main leading-snug">
                          {problem.nome}
                        </h3>
                        <div className="text-[11.5px] text-text-muted mt-0.5 leading-snug">
                          <span
                            className="inline-block w-1.5 h-1.5 rounded-full align-middle mr-1.5 -translate-y-[1px]"
                            style={{ backgroundColor: areaColor }}
                          />
                          {topic?.nome} · {problem.plataforma}
                          {problem.dificuldade ? ` · ${problem.dificuldade}` : ''}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium shrink-0 whitespace-nowrap ${statusInfo.textClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
                      <span>{statusInfo.shortLabel}</span>
                    </span>
                  </div>

                  {/* Conceito Principal */}
                  {problem.conceitoPrincipal && (
                    <div
                      className="px-3 py-2.5 rounded-lg bg-surface-subtle border-l-2 text-xs text-text-secondary leading-relaxed"
                      style={{ borderLeftColor: areaColor }}
                    >
                      <div className="text-[10px] font-semibold uppercase tracking-[0.05em] text-text-muted mb-0.5">
                        Conceito principal
                      </div>
                      <p>{problem.conceitoPrincipal}</p>
                    </div>
                  )}

                  {/* Motivo da Estrela */}
                  {problem.motivoEstrela && (
                    <p className="text-xs text-text-muted leading-relaxed">
                      {problem.motivoEstrela}
                    </p>
                  )}
                </div>

                {/* Rodapé */}
                <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
                  <span className="text-[11.5px] text-text-muted tabular-nums">
                    {problem.dataUltimaRevisao
                      ? `Revisado ${problem.qtdRevisoes}x · ${formatDatePtBR(problem.dataUltimaRevisao)}`
                      : 'Nunca revisado'}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <a
                      href={sanitizeUrl(problem.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7 h-7 rounded-md text-icon-default hover:text-text-main hover:bg-surface-subtle inline-flex items-center justify-center transition-colors"
                      title="Abrir no juiz online"
                    >
                      <ExternalLink className="w-3.5 h-3.5 stroke-[1.75]" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openReviewModal(problem)}
                      className="h-[29px] px-2.5 rounded-[7px] border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-text-secondary hover:text-text-main font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCw className="w-3 h-3 stroke-[1.75]" />
                      <span>Revisar</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
