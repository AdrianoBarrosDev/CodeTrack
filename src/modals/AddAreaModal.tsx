import React, { useState, useEffect } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { getAreaColor } from '../utils/helpers';

interface AddAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddAreaModal: React.FC<AddAreaModalProps> = ({ isOpen, onClose }) => {
  const { addArea, areas } = useApp();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [cor, setCor] = useState('#4F46E5');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;

    addArea({
      userId: 'usr_1',
      nome: nome.trim(),
      descricao: descricao.trim(),
      ordem: areas.length + 1,
      cor,
      icone: 'Folder',
    });

    setNome('');
    setDescricao('');
    onClose();
  };

  const presetColors = [
    '#4F46E5',
    '#059669',
    '#0284C7',
    '#D97706',
    '#E11D48',
    '#8B5CF6',
    '#0D9488',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface rounded-[14px] shadow-modal max-w-[440px] w-full border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-icon-default stroke-[1.75]" />
            <h3 className="text-sm font-semibold text-text-main">Nova área de conhecimento</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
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
                Nome da área *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Teoria dos Jogos ou Álgebra Linear"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Descrição
              </label>
              <textarea
                rows={2}
                placeholder="Breve resumo dos conceitos desta área..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main placeholder:text-text-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15 resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-2">
                Cor identificadora
              </label>
              <div className="flex items-center gap-2.5">
                {presetColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCor(c)}
                    style={{ backgroundColor: getAreaColor(c) }}
                    className={`w-5 h-5 rounded-full transition-transform ${
                      cor === c
                        ? 'scale-110 ring-2 ring-offset-2 ring-offset-surface ring-text-secondary'
                        : 'hover:scale-110 opacity-85 hover:opacity-100'
                    }`}
                    aria-label={`Selecionar cor ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-border-subtle flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-[34px] px-3 rounded-lg border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-xs font-medium text-text-secondary hover:text-text-main transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-[34px] px-4 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white text-xs font-medium transition-colors"
            >
              Criar área
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
