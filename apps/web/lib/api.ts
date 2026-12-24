import type { ApiResponse } from '@lmcm/shared-types';

/**
 * Appels serveur uniquement. Le navigateur utilise le proxy relatif /api/*
 * (voir app/api/[...path]/route.ts), jamais une URL localhost exposée au client.
 */
export async function apiRequest<T>(path: string): Promise<ApiResponse<T> | null> {
  const baseUrl = process.env.API_INTERNAL_URL ?? process.env.API_URL;
  if (!baseUrl) return null;

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api${path}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    return (await response.json()) as ApiResponse<T>;
  } catch {
    return null;
  }
}
