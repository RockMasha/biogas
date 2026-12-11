import { EnvValidationError } from '../api/envError';

export const isEnvValidationError = (value: unknown): value is EnvValidationError =>
  value instanceof EnvValidationError;
