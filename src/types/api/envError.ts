/** Одна некоректна змінна .env для екрана помилки. */
export type EnvIssue = {
  variable: string;
  message: string;
};

/** Кидається лише при старті, якщо .env невалідний; main.tsx показує екран помилки. */
export class EnvValidationError extends Error {
  readonly issues: EnvIssue[];

  constructor(issues: EnvIssue[]) {
    super(`Invalid .env: ${issues.map((issue) => issue.variable).join(', ')}`);
    this.name = 'EnvValidationError';
    this.issues = issues;
  }
}
