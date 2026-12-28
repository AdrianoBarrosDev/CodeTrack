import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderPlus, Plus, Star, ChevronRight, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatDatePtBR, getAreaColor } from '../utils/helpers';
import { AreaIcon } from '../components/ui/AreaIcon';
import { AddAreaModal } from '../modals/AddAreaModal';
import { AddTopicModal } from '../modals/AddTopicModal';

export const MySubjects: React.FC = () => {
  const { areas, topics, problems, deleteArea } = useApp();
  const navigate = useNavigate();

  const [isAddAreaOpen, setIsAddAreaOpen] = useState(false);
  const [isAddTopicOpen, setIsAddTopicOpen] = useState(false);
  const [selectedAreaForNewTopic, setSelectedAreaForNewTopic] = useState<string | undefined>();
  const [areaFilter, setAreaFilter] = useState<string>('todas');

  const handleOpenAddTopic = (areaId?: string) => {
    setSelectedAreaForNewTopic(areaId);
    setIsAddTopicOpen(true);
  };

  const visibleAreas =
    areaFilter === 'todas' ? areas : areas.filter((a) => a.id === areaFilter);

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
            Meus assuntos
          </h1>
          <p className="text-[13px] text-text-secondary mt-1">
            Organize sua biblioteca por áreas e acompanhe o progresso em cada tópico.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddAreaOpen(true)}
            className="h-[34px] px-3 rounded-lg border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-text-secondary hover:text-text-main text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <FolderPlus className="w-[15px] h-[15px] text-icon-default stroke-[1.75]" />
            <span>Nova área</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenAddTopic()}
            className="h-[34px] px-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-[15px] h-[15px] stroke-[2]" />
            <span>Novo tópico</span>
          </button>
        </div>
      </div>

      {/* Filtro rápido por área (pills minimalistas com dot harmônico) */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => setAreaFilter('todas')}
          className={`h-[32px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
            areaFilter === 'todas'
              ? 'border-[var(--brand-border)] bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400'
              : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-main'
          }`}
        >
          Todas ({areas.length})
        </button>
        {areas.map((area) => {
          const active = areaFilter === area.id;
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => setAreaFilter(area.id)}
              className={`h-[32px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                active
                  ? 'border-[var(--brand-border)] bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400'
                  : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-main'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: getAreaColor(area.cor) }}
              />
              <span>{area.nome}</span>
            </button>
          );
        })}
      </div>

      {/* Blocos por Área */}
      <div className="space-y-4">
        {visibleAreas.map((area) => {
          const areaTopics = topics.filter((t) => t.areaId === area.id);
          const areaTopicIds = areaTopics.map((t) => t.id);
          const totalAreaSolved = problems.filter(
            (p) => areaTopicIds.includes(p.topicId) && p.status === 'Resolvido'
          ).length;
          const totalAreaStars = problems.filter(
            (p) => areaTopicIds.includes(p.topicId) && p.isStar
          ).length;
          const areaColor = getAreaColor(area.cor);

          return (
            <section
              key={area.id}
              className="bg-surface rounded-card border border-border overflow-hidden"
            >
              {/* Cabeçalho da Área */}
              <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-[7px] bg-surface-subtle flex items-center justify-center shrink-0">
                    <AreaIcon name={area.icone} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="w-[7px] h-[7px] rounded-full shrink-0"
                        style={{ backgroundColor: areaColor }}
                      />
                      <h2 className="text-[14.5px] font-semibold text-text-main">
                        {area.nome}
                      </h2>
                      <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-text-secondary text-[11px] font-medium tabular-nums">
                        {areaTopics.length} tópico{areaTopics.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    {area.descricao && (
                      <p className="text-xs text-text-muted mt-0.5">{area.descricao}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-3 text-xs text-text-secondary tabular-nums">
                    <span>
                      <strong className="font-semibold text-text-main">{totalAreaSolved}</strong> resolvidos
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 stroke-[1.75]" />
                      {totalAreaStars}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenAddTopic(area.id)}
                      className="w-8 h-8 rounded-lg text-icon-default hover:text-text-main hover:bg-surface-subtle flex items-center justify-center transition-colors"
                      title="Adicionar tópico nesta área"
                    >
                      <Plus className="w-4 h-4 stroke-[1.75]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Tem certeza que deseja excluir a área "${area.nome}" e seus tópicos?`
                          )
                        ) {
                          deleteArea(area.id);
                          if (areaFilter === area.id) setAreaFilter('todas');
                        }
                      }}
                      className="w-8 h-8 rounded-lg text-icon-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors"
                      title="Excluir área"
                    >
                      <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Grid de Tópicos */}
              <div className="p-5 pt-4">
                {areaTopics.length === 0 ? (
                  <div className="text-center py-6 text-xs text-text-muted">
                    Nenhum tópico cadastrado nesta área ainda.{' '}
                    <button
                      type="button"
                      onClick={() => handleOpenAddTopic(area.id)}
                      className="text-brand-600 dark:text-brand-400 hover:underline font-medium"
                    >
                      Criar primeiro tópico
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {areaTopics.map((topic) => {
                      const topicProblems = problems.filter((p) => p.topicId === topic.id);
                      const solvedCount = topicProblems.filter(
                        (p) => p.status === 'Resolvido'
                      ).length;
                      const starsCount = topicProblems.filter((p) => p.isStar).length;
                      const targetMeta = topic.metaProblemas || 10;
                      const progressPct = Math.min(
                        100,
                        Math.round((solvedCount / targetMeta) * 100)
                      );

                      const lastProblem = [...topicProblems].sort((a, b) =>
                        b.dataResolucao.localeCompare(a.dataResolucao)
                      )[0];

                      return (
                        <article
                          key={topic.id}
                          onClick={() => navigate(`/assuntos/${topic.id}`)}
                          className="group p-4 rounded-[10px] border border-border hover:border-[var(--brand-border)] hover:bg-surface-hover bg-surface transition-colors cursor-pointer flex flex-col justify-between gap-3.5"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-[13.5px] font-semibold text-text-main group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors leading-snug">
                                {topic.nome}
                              </h3>
                              <span className="px-2 py-0.5 rounded-md bg-surface-subtle text-text-secondary text-[10.5px] font-medium shrink-0">
                                {topic.nivelDominio || 'Intermediário'}
                              </span>
                            </div>

                            {topic.descricao && (
                              <p className="text-xs text-text-muted line-clamp-1 mt-1">
                                {topic.descricao}
                              </p>
                            )}

                            <div className="flex items-center gap-2.5 mt-2 text-xs text-text-secondary tabular-nums">
                              <span>{solvedCount} resolvidos</span>
                              {starsCount > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <Star className="w-3 h-3 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400 stroke-[1.75]" />
                                  {starsCount}
                                </span>
                              )}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-[11px] text-text-muted mb-1.5 tabular-nums">
                              <span>
                                Meta {solvedCount}/{targetMeta}
                              </span>
                              <span className="font-semibold text-text-main">{progressPct}%</span>
                            </div>
                            <div className="h-1 w-full bg-surface-subtle rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                  width: `${progressPct}%`,
                                  backgroundColor: areaColor,
                                }}
                              />
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-text-muted mt-2.5">
                              <span className="tabular-nums">
                                Último: {lastProblem ? formatDatePtBR(lastProblem.dataResolucao) : '—'}
                              </span>
                              <span className="text-text-secondary group-hover:text-brand-600 dark:group-hover:text-brand-400 inline-flex items-center gap-0.5 transition-colors">
                                Abrir <ChevronRight className="w-3 h-3 stroke-[1.75]" />
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Modais */}
      <AddAreaModal isOpen={isAddAreaOpen} onClose={() => setIsAddAreaOpen(false)} />
      <AddTopicModal
        isOpen={isAddTopicOpen}
        onClose={() => setIsAddTopicOpen(false)}
        defaultAreaId={selectedAreaForNewTopic}
      />
    </div>
  );
};
