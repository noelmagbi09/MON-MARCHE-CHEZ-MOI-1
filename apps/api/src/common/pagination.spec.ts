import { BadRequestException } from '@nestjs/common';
import { paginate, parsePagination } from './pagination';

describe('pagination', () => {
  it('applique les valeurs par défaut et calcule skip/take', () => {
    expect(parsePagination({})).toEqual({ page: 1, perPage: 20, skip: 0, take: 20 });
    expect(parsePagination({ page: '3', perPage: '10' })).toEqual({
      page: 3,
      perPage: 10,
      skip: 20,
      take: 10,
    });
  });

  it('borne perPage à 100 et refuse les valeurs invalides', () => {
    expect(parsePagination({ perPage: '500' }).perPage).toBe(100);
    expect(() => parsePagination({ page: 'abc' })).toThrow(BadRequestException);
    expect(() => parsePagination({ perPage: '0' })).toThrow(BadRequestException);
  });

  it('retourne une enveloppe avec les métadonnées de pagination', () => {
    const result = paginate([{ id: '1' }], 21, parsePagination({ page: 2, perPage: 10 }));
    expect(result.success).toBe(true);
    expect(result.data).toHaveLength(1);
    expect(result.meta).toMatchObject({ page: 2, total: 21, totalPages: 3 });
  });
});
