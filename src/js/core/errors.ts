// errors.ts – sprachneutrale Fachfehler und verständliche Fehlermeldungen
//
// Die Datenschicht wirft DomainError mit einem i18n-Schlüssel statt fertigem Text.
// Erst beim Anzeigen wird die Meldung in die aktuelle Sprache übersetzt.

import { t } from './i18n.ts';
import { DomainError } from '../domain/domain-error.ts';
export { DomainError } from '../domain/domain-error.ts';

/**
 * Fehler in eine verständliche Meldung übersetzen.
 * Fachliche Fehler werden als übersetztes Detail angehängt, technische Fehler nie direkt angezeigt.
 * @param fallback  Bereits übersetzte, aktionsbezogene Meldung, z. B. t('transaction.bookingFailed')
 */
export function describeError(err: unknown, fallback: string): string {
  if ((err as { name?: unknown } | null | undefined)?.name === 'QuotaExceededError') return `${fallback} ${t('errors.storageFull')}`;
  if (err instanceof DomainError) {
    const detail = t(`errors.${err.code}`, err.params).replace(/[.!]$/, '');
    return t('errors.withDetail', { message: fallback, detail });
  }
  return fallback;
}
