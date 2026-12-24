# Prisma

- `schema.prisma` est la source de vérité du modèle de données.
- `migrations/20261224000000_init/migration.sql` est la migration initiale PostgreSQL.
- `migration_lock.toml` fixe le provider à PostgreSQL.

Commandes depuis la racine du monorepo :

```bash
npm run prisma:generate
npm run prisma:validate
npm run prisma:migrate:deploy
# Pour créer une migration de développement après un changement de schéma :
npm run prisma:migrate -- --name description_du_changement
```

Toute modification du schéma doit être accompagnée d’une migration et de tests. Ne pas utiliser `prisma db push` en production.
