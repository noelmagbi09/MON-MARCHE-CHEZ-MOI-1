import { BadRequestException } from '@nestjs/common';
import { ApiEnvelope, ok } from './response';

export interface PageParams {
  page: number;
  perPage: number;
  skip: number;
  take: number;
}

function positiveInteger(value: string | number | undefined, fallback: number, label: string): number {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new BadRequestException(`${label} doit être un entier strictement positif`);
  }
  return parsed;
}

/** Parse et borne les paramètres de pagination (TRD §8 : pagination standardisée). */
export function parsePagination(query: {
  page?: string | number;
  perPage?: string | number;
}): PageParams {
  const page = positiveInteger(query.page, 1, 'page');
  const perPage = Math.min(100, positiveInteger(query.perPage, 20, 'perPage'));
  return { page, perPage, skip: (page - 1) * perPage, take: perPage };
}

/** Construit l'enveloppe de pagination standard { success, data, meta }. */
export function paginate<T>(data: T[], total: number, params: PageParams): ApiEnvelope<T[]> {
  return ok(data, {
    page: params.page,
    perPage: params.perPage,
    total,
    totalPages: Math.max(1, Math.ceil(total / params.perPage)),
  });
}
