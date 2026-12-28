import { Problem } from '../types';

export const getTodayISO = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const formatDatePtBR = (dateStr: string): string => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;

  const months = [
    'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
    'jul', 'ago', 'set', 'out', 'nov', 'dez'
  ];

  const mIdx = parseInt(month, 10) - 1;
  return `${parseInt(day, 10)} ${months[mIdx] || month}`;
};

export const getFullCurrentDatePtBR = (): string => {
  const now = new Date();
  const daysOfWeek = [
    'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
    'Quinta-feira', 'Sexta-feira', 'Sábado'
  ];
  const months = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ];
  const dayName = daysOfWeek[now.getDay()];
  const dayNum = now.getDate();
  const monthName = months[now.getMonth()];
  const year = now.getFullYear();

  return `${dayName}, ${dayNum} de ${monthName} de ${year}`;
};

/**
 * Converte as cores hex cadastradas nas áreas em tokens CSS harmônicos
 * que se adaptam automaticamente entre Light Mode e Dark Mode.
 */
const AREA_COLOR_TOKEN_MAP: Record<string, string> = {
  '#4F46E5': 'var(--area-ed)',
  '#059669': 'var(--area-grafos)',
  '#10B981': 'var(--area-grafos)',
  '#0284C7': 'var(--area-dp)',
  '#0EA5E9': 'var(--area-dp)',
  '#D97706': 'var(--area-math)',
  '#E11D48': 'var(--area-strings)',
  '#8B5CF6': 'var(--area-geo)',
  '#0D9488': 'var(--area-teal)',
};

export const getAreaColor = (hex?: string): string => {
  if (!hex) return 'var(--brand)';
  const normalized = hex.trim().toUpperCase();
  return AREA_COLOR_TOKEN_MAP[normalized] || hex;
};

export type ReviewStatusCategory = 'pendente' | 'hoje' | 'em_breve' | 'nunca' | 'em_dia';

export interface ReviewStatusInfo {
  label: string;
  shortLabel: string;
  type: ReviewStatusCategory;
  dotClass: string;
  textClass: string;
  colorClass: string;
}

export const getReviewStatus = (problem: Problem): ReviewStatusInfo => {
  if (!problem.isStar) {
    return {
      label: 'Normal',
      shortLabel: 'Normal',
      type: 'em_dia',
      dotClass: 'bg-text-muted',
      textClass: 'text-text-muted',
      colorClass: 'text-text-muted',
    };
  }

  if (!problem.dataUltimaRevisao && !problem.proximaRevisao) {
    return {
      label: 'Nunca revisado',
      shortLabel: 'Nunca revisado',
      type: 'nunca',
      dotClass: 'bg-text-muted',
      textClass: 'text-text-secondary',
      colorClass: 'text-text-secondary',
    };
  }

  const todayStr = getTodayISO();
  const nextRev = problem.proximaRevisao || '';

  if (nextRev < todayStr) {
    return {
      label: 'Revisão pendente',
      shortLabel: 'Pendente',
      type: 'pendente',
      dotClass: 'bg-rose-500 dark:bg-rose-400',
      textClass: 'text-rose-600 dark:text-rose-400',
      colorClass: 'text-rose-600 dark:text-rose-400',
    };
  }

  if (nextRev === todayStr) {
    return {
      label: 'Revisar hoje',
      shortLabel: 'Hoje',
      type: 'hoje',
      dotClass: 'bg-amber-500 dark:bg-amber-400',
      textClass: 'text-amber-600 dark:text-amber-400',
      colorClass: 'text-amber-600 dark:text-amber-400',
    };
  }

  return {
    label: `Revisar em ${formatDatePtBR(nextRev)}`,
    shortLabel: `Em ${formatDatePtBR(nextRev)}`,
    type: 'em_breve',
    dotClass: 'bg-brand-600 dark:bg-brand-400',
    textClass: 'text-text-secondary',
    colorClass: 'text-text-secondary',
  };
};

export const calculateMaxReviewDate = (fromDateStr: string = getTodayISO()): string => {
  const parts = fromDateStr.split('-');
  const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  date.setDate(date.getDate() + 60);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const addDaysToDate = (fromDateStr: string, days: number): string => {
  const parts = fromDateStr.split('-');
  const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const sanitizeUrl = (url?: string): string => {
  if (!url) return '#';
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
      return `https://${trimmed}`;
    }
  }
  return '#';
};
