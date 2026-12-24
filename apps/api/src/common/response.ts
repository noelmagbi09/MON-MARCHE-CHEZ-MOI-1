export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: Record<string, unknown>;
}

/** Construit une réponse de succès enveloppée (format standardisé). */
export function ok<T>(data?: T, meta?: Record<string, unknown>): ApiEnvelope<T> {
  return { success: true, data, meta };
}

/** Construit une réponse d'erreur enveloppée. */
export function fail(code: string, message: string, details?: unknown): ApiEnvelope<never> {
  return { success: false, error: { code, message, details } };
}
