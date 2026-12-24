import { DEFAULT_ROLE_PERMISSIONS, PERMISSIONS, ROLE_CODES } from './permissions';

describe('référentiel RBAC', () => {
  it('ne référence que des permissions déclarées', () => {
    const declared = new Set<string>(Object.values(PERMISSIONS));
    for (const permissions of Object.values(DEFAULT_ROLE_PERMISSIONS)) {
      for (const permission of permissions) expect(declared.has(permission)).toBe(true);
    }
  });

  it('accorde toutes les permissions aux super administrateurs et aucune au client', () => {
    expect(DEFAULT_ROLE_PERMISSIONS[ROLE_CODES.SUPER_ADMIN]).toHaveLength(
      Object.values(PERMISSIONS).length,
    );
    expect(DEFAULT_ROLE_PERMISSIONS[ROLE_CODES.CUSTOMER]).toEqual([]);
  });
});
