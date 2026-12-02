/** Parameter für die Übersetzung von `errors.<code>` */
export type DomainErrorParams = Record<string, string | number>;

export class DomainError extends Error {
  /** i18n-Schlüssel unter `errors.` */
  code: string;
  params: DomainErrorParams | undefined;

  constructor(key: string, params?: DomainErrorParams) {
    super(key);
    this.name = 'DomainError';
    this.code = key;
    this.params = params;
  }
}
