import React, { useState, useEffect } from 'react';
import { X, Star, Link2, Plus } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { Problem, ProblemStatus } from '../types';
import { sanitizeUrl, getTodayISO } from '../utils/helpers';

export const AddProblemModal: React.FC = () => {
  const {
    isAddProblemOpen,
    closeAddProblem,
    selectedTopicForNewProblem,
    areas,
    topics,
    addProblem,
  } = useApp();

  const [nome, setNome] = useState('');
  const [url, setUrl] = useState('');
  const [plataforma, setPlataforma] = useState<Problem['plataforma']>('CSES');
  const [selectedAreaId, setSelectedAreaId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [dificuldade, setDificuldade] = useState('Médio');
  const [dataResolucao, setDataResolucao] = useState(getTodayISO);
  const [status, setStatus] = useState<ProblemStatus>('Resolvido');
  const [observacoes, setObservacoes] = useState('');

  const [isStar, setIsStar] = useState(false);
  const [conceitoPrincipal, setConceitoPrincipal] = useState('');
  const [motivoEstrela, setMotivoEstrela] = useState('');

  useEffect(() => {
    if (isAddProblemOpen) {
      if (selectedTopicForNewProblem) {
        const topic = topics.find((t) => t.id === selectedTopicForNewProblem);
        if (topic) {
          setSelectedAreaId(topic.areaId);
          setSelectedTopicId(topic.id);
        }
      } else if (areas.length > 0) {
        setSelectedAreaId(areas[0].id);
        const firstTopic = topics.find((t) => t.areaId === areas[0].id);
        setSelectedTopicId(firstTopic ? firstTopic.id : '');
      }
      setNome('');
      setUrl('');
      setDataResolucao(getTodayISO());
      setObservacoes('');
      setIsStar(false);
      setConceitoPrincipal('');
      setMotivoEstrela('');
    }
  }, [isAddProblemOpen, selectedTopicForNewProblem, areas, topics]);

  useEffect(() => {
    if (!isAddProblemOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAddProblem();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAddProblemOpen, closeAddProblem]);

  const handleAreaChange = (areaId: string) => {
    setSelectedAreaId(areaId);
    const firstTopic = topics.find((t) => t.areaId === areaId);
    setSelectedTopicId(firstTopic ? firstTopic.id : '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !selectedTopicId) return;

    const safeUrl = sanitizeUrl(url);
    addProblem({
      nome: nome.trim(),
      url: safeUrl !== '#' ? safeUrl : 'https://cses.fi/problemset',
      plataforma,
      topicId: selectedTopicId,
      dificuldade,
      dataResolucao,
      status,
      observacoes: observacoes.trim(),
      isStar,
      conceitoPrincipal: isStar ? conceitoPrincipal.trim() : undefined,
      motivoEstrela: isStar ? motivoEstrela.trim() : undefined,
    });

    closeAddProblem();
  };

  if (!isAddProblemOpen) return null;

  const currentAreaTopics = topics.filter((t) => t.areaId === selectedAreaId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAddProblem();
      }}
    >
      <div className="bg-surface rounded-[14px] shadow-modal max-w-[500px] w-full max-h-[88vh] overflow-y-auto border border-border flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between sticky top-0 bg-surface z-10">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-icon-default stroke-[1.75]" />
            <h2 className="text-sm font-semibold text-text-main">Adicionar problema</h2>
          </div>
          <button
            type="button"
            onClick={closeAddProblem}
            className="w-8 h-8 rounded-lg text-icon-default hover:text-text-main hover:bg-surface-subtle flex items-center justify-center transition-colors"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Nome do problema *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Range Sum Queries II ou 1593B"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Plataforma
                </label>
                <select
                  value={plataforma}
                  onChange={(e) => setPlataforma(e.target.value as Problem['plataforma'])}
                  className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
                >
                  <option value="CSES">CSES</option>
                  <option value="Codeforces">Codeforces</option>
                  <option value="AtCoder">AtCoder</option>
                  <option value="Beecrowd">Beecrowd</option>
                  <option value="CodeChef">CodeChef</option>
                  <option value="LeetCode">LeetCode</option>
                  <option value="Outra">Outra</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Link do problema
                </label>
                <div className="relative">
                  <Link2 className="w-3.5 h-3.5 text-icon-muted stroke-[1.75] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full h-[34px] pl-8 pr-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Área de conhecimento *
                </label>
                <select
                  value={selectedAreaId}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
                >
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Tópico *
                </label>
                <select
                  value={selectedTopicId}
                  onChange={(e) => setSelectedTopicId(e.target.value)}
                  required
                  className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
                >
                  {currentAreaTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nome}
                    </option>
                  ))}
                  {currentAreaTopics.length === 0 && (
                    <option value="">Nenhum tópico nesta área</option>
                  )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Dificuldade
                </label>
                <input
                  type="text"
                  placeholder="Ex: Médio, 1400"
                  value={dificuldade}
                  onChange={(e) => setDificuldade(e.target.value)}
                  className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Data resolução
                </label>
                <input
                  type="date"
                  value={dataResolucao}
                  onChange={(e) => setDataResolucao(e.target.value)}
                  className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main tabular-nums focus:outline-none focus:border-brand-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProblemStatus)}
                  className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
                >
                  <option value="Resolvido">Resolvido</option>
                  <option value="Em andamento">Em andamento</option>
                  <option value="Revisar">Revisar</option>
                </select>
              </div>
            </div>

            {/* Switch limpo para Problema Estrela */}
            <div>
              <button
                type="button"
                onClick={() => setIsStar(!isStar)}
                className="w-full px-3.5 py-3 rounded-[10px] border border-border bg-background-alt hover:border-border-strong transition-colors flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Star
                    className={`w-4 h-4 stroke-[1.75] shrink-0 transition-colors ${
                      isStar
                        ? 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400'
                        : 'text-icon-muted'
                    }`}
                  />
                  <div>
                    <div className="text-[12.5px] font-semibold text-text-main">
                      Marcar como Problema Estrela
                    </div>
                    <div className="text-[11.5px] text-text-muted">
                      Incluir no ciclo de revisão espaçada
                    </div>
                  </div>
                </div>
                <span
                  className={`w-[34px] h-[19px] rounded-full relative transition-colors shrink-0 ${
                    isStar ? 'bg-brand-600 dark:bg-brand-500' : 'bg-border-strong'
                  }`}
                >
                  <span
                    className={`w-[15px] h-[15px] rounded-full bg-white absolute top-[2px] left-[2px] transition-transform ${
                      isStar ? 'translate-x-[15px]' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              {isStar && (
                <div className="mt-3 space-y-2.5">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Conceito principal ensinado
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: BFS em grid para menor caminho com reconstrução"
                      value={conceitoPrincipal}
                      onChange={(e) => setConceitoPrincipal(e.target.value)}
                      className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">
                      Por que este problema é referência?
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Fixa a estrutura base de filas e matriz de visitados"
                      value={motivoEstrela}
                      onChange={(e) => setMotivoEstrela(e.target.value)}
                      className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Observações / Dicas
              </label>
              <textarea
                rows={2}
                placeholder="Anotações rápidas sobre complexidade, edge cases ou truques..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15 resize-y"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 border-t border-border-subtle flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeAddProblem}
              className="h-[34px] px-3 rounded-lg border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-xs font-medium text-text-secondary hover:text-text-main transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-[34px] px-4 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white text-xs font-medium transition-colors"
            >
              Salvar problema
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
