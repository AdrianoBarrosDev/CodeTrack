import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Star, ExternalLink, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { formatDatePtBR, getAreaColor, sanitizeUrl } from '../utils/helpers';

export const SolvedProblems: React.FC = () => {
  const { problems, topics, areas, openAddProblem, toggleStar, deleteProblem } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState('todas');
  const [selectedTopic, setSelectedTopic] = useState('todos');
  const [selectedPlatform, setSelectedPlatform] = useState('todas');
  const [selectedStatus, setSelectedStatus] = useState<string>('todos');
  const [onlyStars, setOnlyStars] = useState(false);

  const availableTopics = useMemo(() => {
    if (selectedArea === 'todas') return topics;
    return topics.filter((t) => t.areaId === selectedArea);
  }, [topics, selectedArea]);

  const filteredProblems = useMemo(() => {
    return problems.filter((problem) => {
      if (
        search.trim() &&
        !problem.nome.toLowerCase().includes(search.toLowerCase()) &&
        !problem.plataforma.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }

      if (onlyStars && !problem.isStar) return false;
      if (selectedStatus !== 'todos' && problem.status !== selectedStatus) return false;
      if (selectedPlatform !== 'todas' && problem.plataforma !== selectedPlatform) return false;
      if (selectedTopic !== 'todos' && problem.topicId !== selectedTopic) return false;

      if (selectedArea !== 'todas') {
        const topic = topics.find((t) => t.id === problem.topicId);
        if (!topic || topic.areaId !== selectedArea) return false;
      }

      return true;
    });
  }, [
    problems,
    search,
    onlyStars,
    selectedStatus,
    selectedPlatform,
    selectedTopic,
    selectedArea,
    topics,
  ]);

  const hasFilters =
    Boolean(search) ||
    selectedArea !== 'todas' ||
    selectedTopic !== 'todos' ||
    selectedPlatform !== 'todas' ||
    selectedStatus !== 'todos' ||
    onlyStars;

  const clearFilters = () => {
    setSearch('');
    setSelectedArea('todas');
    setSelectedTopic('todos');
    setSelectedPlatform('todas');
    setSelectedStatus('todos');
    setOnlyStars(false);
  };

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
            Problemas resolvidos
          </h1>
          <p className="text-[13px] text-text-secondary mt-1">
            Histórico completo dos desafios cadastrados na sua jornada.
          </p>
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

      {/* Barra de filtros única e compacta */}
      <div className="bg-surface px-3.5 py-3 rounded-card border border-border flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-[15px] h-[15px] text-icon-muted stroke-[1.75] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar problema ou plataforma..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-[33px] pl-8 pr-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15 transition-colors"
          />
        </div>

        <select
          value={selectedArea}
          onChange={(e) => {
            setSelectedArea(e.target.value);
            setSelectedTopic('todos');
          }}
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
          value={selectedTopic}
          onChange={(e) => setSelectedTopic(e.target.value)}
          className="h-[33px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
        >
          <option value="todos">Todos os tópicos</option>
          {availableTopics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nome}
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
          <option value="CodeChef">CodeChef</option>
          <option value="LeetCode">LeetCode</option>
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="h-[33px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600"
        >
          <option value="todos">Status</option>
          <option value="Resolvido">Resolvido</option>
          <option value="Em andamento">Em andamento</option>
          <option value="Revisar">Revisar</option>
        </select>

        <button
          type="button"
          onClick={() => setOnlyStars(!onlyStars)}
          className={`h-[33px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
            onlyStars
              ? 'border-[var(--brand-border)] bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400'
              : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-main'
          }`}
        >
          <Star
            className={`w-3.5 h-3.5 stroke-[1.75] ${
              onlyStars
                ? 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400'
                : 'text-icon-muted'
            }`}
          />
          <span>Estrelas</span>
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="h-[29px] px-2.5 rounded-md text-xs font-medium text-text-secondary hover:text-text-main hover:bg-surface-subtle transition-colors"
          >
            Limpar
          </button>
        )}

        <span className="ml-auto text-xs text-text-muted tabular-nums">
          {filteredProblems.length} de {problems.length}
        </span>
      </div>

      {/* Tabela Clean */}
      <div className="bg-surface rounded-card border border-border overflow-hidden">
        {filteredProblems.length === 0 ? (
          <div className="text-center py-14 px-4">
            <p className="text-text-secondary font-medium text-sm">
              Nenhum problema encontrado com os filtros atuais.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 text-brand-600 dark:text-brand-400 hover:underline text-xs font-medium"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-border text-text-muted text-[11px]">
                  <th className="py-2.5 px-4 font-medium">Problema</th>
                  <th className="py-2.5 px-3.5 font-medium">Tópico</th>
                  <th className="py-2.5 px-3.5 font-medium">Plataforma</th>
                  <th className="py-2.5 px-3.5 font-medium">Dificuldade</th>
                  <th className="py-2.5 px-3.5 font-medium">Status</th>
                  <th className="py-2.5 px-3.5 font-medium">Data</th>
                  <th className="py-2.5 px-3.5 font-medium text-center">Estrela</th>
                  <th className="py-2.5 px-4 w-11"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredProblems.map((problem) => {
                  const topic = topics.find((t) => t.id === problem.topicId);
                  const area = areas.find((a) => a.id === topic?.areaId);
                  const areaColor = getAreaColor(area?.cor);

                  return (
                    <tr key={problem.id} className="hover:bg-surface-hover transition-colors group">
                      <td className="py-2.5 px-4">
                        <a
                          href={sanitizeUrl(problem.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-text-main hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>{problem.nome}</span>
                          <ExternalLink className="w-3 h-3 text-icon-muted opacity-0 group-hover:opacity-100 transition-opacity stroke-[1.75]" />
                        </a>
                      </td>

                      <td className="py-2.5 px-3.5">
                        <button
                          type="button"
                          onClick={() => topic && navigate(`/assuntos/${topic.id}`)}
                          className="text-left group/topic"
                        >
                          <div className="font-medium text-text-main group-hover/topic:text-brand-600 dark:group-hover/topic:text-brand-400 transition-colors">
                            {topic?.nome || 'Geral'}
                          </div>
                          {area && (
                            <div className="text-[11px] text-text-muted inline-flex items-center gap-1.5 mt-0.5">
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: areaColor }}
                              />
                              <span>{area.nome}</span>
                            </div>
                          )}
                        </button>
                      </td>

                      <td className="py-2.5 px-3.5">
                        <span className="px-2 py-0.5 rounded-md text-[11.5px] font-medium bg-surface-subtle text-text-secondary">
                          {problem.plataforma}
                        </span>
                      </td>

                      <td className="py-2.5 px-3.5 text-text-secondary">
                        {problem.dificuldade || '—'}
                      </td>

                      <td className="py-2.5 px-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary whitespace-nowrap">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              problem.status === 'Resolvido'
                                ? 'bg-emerald-500 dark:bg-emerald-400'
                                : problem.status === 'Em andamento'
                                ? 'bg-sky-500 dark:bg-sky-400'
                                : 'bg-amber-500 dark:bg-amber-400'
                            }`}
                          />
                          <span>{problem.status}</span>
                        </span>
                      </td>

                      <td className="py-2.5 px-3.5 text-text-muted tabular-nums whitespace-nowrap">
                        {formatDatePtBR(problem.dataResolucao)}
                      </td>

                      <td className="py-2.5 px-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleStar(problem.id)}
                          className="w-7 h-7 rounded-md hover:bg-surface-subtle inline-flex items-center justify-center transition-colors"
                        >
                          <Star
                            className={`w-[15px] h-[15px] stroke-[1.75] transition-transform active:scale-90 ${
                              problem.isStar
                                ? 'text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400'
                                : 'text-icon-muted hover:text-text-secondary'
                            }`}
                          />
                        </button>
                      </td>

                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Tem certeza que deseja excluir "${problem.nome}"?`)) {
                              deleteProblem(problem.id);
                            }
                          }}
                          className="w-7 h-7 rounded-md text-icon-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 inline-flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all"
                          title="Excluir problema"
                        >
                          <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
