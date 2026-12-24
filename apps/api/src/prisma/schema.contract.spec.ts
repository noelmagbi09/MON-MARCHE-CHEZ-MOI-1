import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const schemaPath = resolve(__dirname, '../../../../prisma/schema.prisma');
const migrationPath = resolve(
  __dirname,
  '../../../../prisma/migrations/20261224000000_init/migration.sql',
);

/**
 * Contrat de non-régression : chaque modèle/enum du schéma doit avoir sa
 * table/type dans la migration initiale. Un nouveau modèle sans migration
 * fait donc échouer ce test automatiquement.
 */
describe('contrat schéma / migration initiale', () => {
  const schema = readFileSync(schemaPath, 'utf8');
  const migration = readFileSync(migrationPath, 'utf8');

  it('couvre tous les modèles Prisma dans le SQL', () => {
    const models = Array.from(schema.matchAll(/^model\s+(\w+)/gm), (match) => match[1]);
    expect(models.length).toBeGreaterThan(50);
    for (const model of models) {
      expect(migration).toContain(`CREATE TABLE "${model}"`);
    }
  });

  it('couvre toutes les énumérations Prisma dans le SQL', () => {
    const enums = Array.from(schema.matchAll(/^enum\s+(\w+)/gm), (match) => match[1]);
    expect(enums.length).toBeGreaterThan(10);
    for (const enumName of enums) {
      expect(migration).toContain(`CREATE TYPE "${enumName}"`);
    }
  });

  it('conserve les montants en entiers et les mots de passe hachés', () => {
    expect(schema).toContain('regularPrice  Int');
    expect(schema).toContain('passwordHash   String');
    expect(schema).not.toMatch(/^\s*password\s+String/m);
  });
});
