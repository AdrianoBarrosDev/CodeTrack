import React, { useState } from 'react';
import { User as UserIcon, Download, RotateCcw, Shield, Save, Sun } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const Settings: React.FC = () => {
  const {
    user,
    updateUser,
    resetToMockData,
    problems,
    areas,
    topics,
    reviews,
    showToast,
    theme,
    setTheme,
  } = useApp();

  const [nome, setNome] = useState(user.nome);
  const [email, setEmail] = useState(user.email);
  const [cargo, setCargo] = useState(user.cargo);
  const [metaGlobal, setMetaGlobal] = useState(user.metaGlobal);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      nome,
      email,
      cargo,
      metaGlobal: Number(metaGlobal) || 200,
    });
  };

  const handleExportData = () => {
    const exportObject = {
      user,
      areas,
      topics,
      problems,
      reviews,
      exportedAt: new Date().toISOString(),
    };

    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(exportObject, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `codetrack_backup_${new Date().toISOString().split('T')[0]}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    showToast('Backup JSON exportado com sucesso!');
  };

  return (
    <div className="space-y-5 max-w-[780px]">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-[21px] font-semibold text-text-main tracking-[-0.025em] leading-tight">
          Configurações
        </h1>
        <p className="text-[13px] text-text-secondary mt-1">
          Preferências da conta, meta global e aparência da interface.
        </p>
      </div>

      {/* Perfil e Meta */}
      <section className="bg-surface rounded-card border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-2">
          <UserIcon className="w-[15px] h-[15px] text-icon-default stroke-[1.75]" />
          <h2 className="text-sm font-semibold text-text-main">Perfil e meta</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Título / Cargo
              </label>
              <input
                type="text"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
                className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">
                Meta global de problemas
              </label>
              <input
                type="number"
                min={10}
                max={5000}
                value={metaGlobal}
                onChange={(e) => setMetaGlobal(Number(e.target.value))}
                className="w-full h-[34px] px-2.5 rounded-lg border border-border bg-surface text-[12.5px] text-text-main tabular-nums focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="h-[34px] px-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400 text-white font-medium text-[12.5px] inline-flex items-center gap-1.5 transition-colors"
            >
              <Save className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Salvar alterações</span>
            </button>
          </div>
        </form>
      </section>

      {/* Aparência (mini-preview visual da interface) */}
      <section className="bg-surface rounded-card border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-2">
          <Sun className="w-[15px] h-[15px] text-icon-default stroke-[1.75]" />
          <h2 className="text-sm font-semibold text-text-main">Aparência</h2>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Modo Claro */}
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-3.5 rounded-[10px] border text-left transition-all flex flex-col gap-2.5 ${
              theme === 'light'
                ? 'border-brand-600 ring-2 ring-brand-500/15'
                : 'border-border hover:border-border-strong'
            }`}
          >
            <div className="h-[68px] rounded-[7px] border border-slate-200/80 bg-[#F8FAFC] p-2 flex gap-2">
              <div className="w-[26%] rounded bg-white border border-slate-200" />
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="h-2.5 w-[45%] rounded-sm bg-[#4F46E5]" />
                <div className="grid grid-cols-3 gap-1.5 flex-1">
                  <div className="rounded bg-white border border-slate-200" />
                  <div className="rounded bg-white border border-slate-200" />
                  <div className="rounded bg-white border border-slate-200" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-text-main">Modo claro</span>
              {theme === 'light' && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--brand-soft)] text-brand-600 dark:text-brand-400">
                  Ativo
                </span>
              )}
            </div>
          </button>

          {/* Modo Escuro */}
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-3.5 rounded-[10px] border text-left transition-all flex flex-col gap-2.5 ${
              theme === 'dark'
                ? 'border-brand-500 ring-2 ring-brand-500/20'
                : 'border-border hover:border-border-strong'
            }`}
          >
            <div className="h-[68px] rounded-[7px] border border-neutral-800 bg-[#141414] p-2 flex gap-2">
              <div className="w-[26%] rounded bg-[#1C1C1C] border border-[#2C2C2C]" />
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="h-2.5 w-[45%] rounded-sm bg-[#6366F1]" />
                <div className="grid grid-cols-3 gap-1.5 flex-1">
                  <div className="rounded bg-[#1C1C1C] border border-[#2C2C2C]" />
                  <div className="rounded bg-[#1C1C1C] border border-[#2C2C2C]" />
                  <div className="rounded bg-[#1C1C1C] border border-[#2C2C2C]" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-text-main">Modo escuro</span>
              {theme === 'dark' && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--brand-soft)] text-brand-400">
                  Ativo
                </span>
              )}
            </div>
          </button>
        </div>
      </section>

      {/* Revisão e Dados */}
      <section className="bg-surface rounded-card border border-border overflow-hidden">
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-2">
          <Shield className="w-[15px] h-[15px] text-icon-default stroke-[1.75]" />
          <h2 className="text-sm font-semibold text-text-main">Revisão e dados</h2>
        </div>

        <div className="px-5 divide-y divide-border-subtle">
          <div className="py-3.5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-[13px] font-medium text-text-main">
                Janela máxima de revisão espaçada
              </div>
              <div className="text-xs text-text-muted mt-0.5">
                Intervalo máximo permitido ao agendar Problemas Estrela.
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-surface-subtle text-text-secondary text-xs font-medium tabular-nums">
              60 dias (2 meses)
            </span>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-[13px] font-medium text-text-main">Exportar backup JSON</div>
              <div className="text-xs text-text-muted mt-0.5">
                Baixe todos os seus problemas, tópicos e histórico de revisões.
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportData}
              className="h-[30px] px-3 rounded-[7px] border border-border hover:border-border-strong bg-surface hover:bg-surface-hover text-text-secondary hover:text-text-main text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Exportar</span>
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <div className="text-[13px] font-medium text-text-main">Restaurar dados iniciais</div>
              <div className="text-xs text-text-muted mt-0.5">
                Volta a base para o conjunto padrão de demonstração.
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm('Deseja realmente restaurar os dados de demonstração originais?')
                ) {
                  resetToMockData();
                }
              }}
              className="h-[30px] px-3 rounded-[7px] border border-border hover:border-rose-500/40 bg-surface hover:bg-rose-500/10 text-text-secondary hover:text-rose-600 dark:hover:text-rose-400 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>Restaurar</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
