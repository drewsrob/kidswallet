// helpTopics.ts – Kontexthilfe: Darstellung je Thema (Texte liegen in i18n unter help.<thema>)

import { t, hasKey } from '../core/i18n.ts';

export interface HelpTopicMeta {
  icon: string;
  tone?: string;
}

export interface HelpTopic extends HelpTopicMeta {
  title: string;
  paragraphs: string[];
  terms: { term: string; text: string }[];
}

/** Symbol aus icons.ts und optionaler Farbton je Hilfethema */
export const HELP_TOPICS: Record<string, HelpTopicMeta> = {
  home: { icon: 'users' },
  wallet: { icon: 'coin' },
  allowances: { icon: 'clock' },
  goals: { icon: 'target' },
  activity: { icon: 'trending-up' },
  transactions: { icon: 'list' },
  earn: { icon: 'plus', tone: 'earn' },
  spend: { icon: 'minus', tone: 'spend' },
  admin: { icon: 'shield' },
  children: { icon: 'users' },
  settings: { icon: 'settings' },
  appearance: { icon: 'palette' },
  currency: { icon: 'exchange' },
  pin: { icon: 'lock' },
  pinChange: { icon: 'key' },
  theme: { icon: 'moon' },
  motion: { icon: 'wind' },
  accentColor: { icon: 'palette' },
  language: { icon: 'globe' },
  backup: { icon: 'shield' },
  backupStatus: { icon: 'clock' },
  backupExport: { icon: 'download' },
  backupImport: { icon: 'upload' },
  transactionsTotal: { icon: 'coin' },
  finance: { icon: 'shield' },
  obligations: { icon: 'list' },
};

/** Übersetztes Hilfethema oder null, falls unbekannt */
export function getHelpTopic(key: string): HelpTopic | null {
  const meta = HELP_TOPICS[key];
  if (!meta || !hasKey(`help.${key}.title`)) return null;
  const paragraphs = t<unknown>(`help.${key}.paragraphs`, { returnObjects: true });
  const terms = hasKey(`help.${key}.terms`) ? t<unknown>(`help.${key}.terms`, { returnObjects: true }) : [];
  return {
    ...meta,
    title: t(`help.${key}.title`),
    paragraphs: Array.isArray(paragraphs) ? paragraphs : [],
    terms: Array.isArray(terms) ? terms : [],
  };
}

/** Screenreader-Beschriftung des Info-Buttons */
export function helpButtonLabel(title: string): string {
  return t('help.buttonLabel', { title });
}
