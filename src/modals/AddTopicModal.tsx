import React, { useState, useEffect } from 'react';
import { X, BookPlus } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

interface AddTopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultAreaId?: string;
}

export const AddTopicModal: React.FC<AddTopicModalProps> = ({
  isOpen,
  onClose,
  defaultAreaId,
}) => {
  const { addTopic, areas } = useApp();
  const [nome, setNome] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [descricao, setDescricao] = useState('');
  const [metaProblemas, setMetaProblemas] = useState(10);

  const areaId = selectedAreaId ?? defaultAreaId ?? (areas[0]?.id ?? '');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedAreaId(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSelectedAreaId(null);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !areaId) return;

    addTopic({
      userId: 'usr_1',
      areaId,
      nome: nome.trim(),
      descricao: descricao.trim(),
      metaProblemas: Number(metaProblemas) || 10,
      nivelDominio: 'Iniciante',
    });

    setNome('');
    setDescricao('');
    setSelectedAreaId(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="bg-surface rounded-[14px] shadow-modal max-w-[440px] w-full border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookPlus className="w-4 h-4 text-icon-default stroke-[1.75]" />
            <h3 className="text-sm font-semibold text-text-main">Novo tópico de estudo</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-lg text-icon-default hover:text-text-main hover:bg-surface-subtle flex items-center justify-center transition-colors"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Nome do tópico *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Treap, Mo's Algorithm, Heavy-Light Decomposition"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Área *
                </label>
                <select
                  value={areaId}
                  onChange={(e) => setSelectedAreaId(e.target.value)}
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
                  Meta de problemas
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={metaProblemas}
                  onChange={(e) => setMetaProblemas(Number(e.target.value))}
                  className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main tabular-nums focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Descrição / Objetivos
              </label>
              <textarea
                rows={2}
                placeholder="O que você planeja dominar neste tópico..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15 resize-y"
              />
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-border-subtle flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="h-[34px] px-3 rounded-lg border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-xs font-medium text-text-secondary hover:text-text-main transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-[34px] px-4 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white text-xs font-medium transition-colors"
            >
              Criar tópico
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
