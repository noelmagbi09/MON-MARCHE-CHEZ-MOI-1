# Infrastructure

Ce dossier est réservé aux configurations d’infrastructure évolutives (reverse proxy, stockage S3, supervision et recherche).

Pour le développement local, utiliser la racine [`../docker-compose.yml`](../docker-compose.yml) :

```bash
cp .env.example .env
npm run db:up
```

Services fournis :

- PostgreSQL 16 sur le port 5432 ;
- Redis 7 sur le port 6379 ;
- Meilisearch sur le port 7700 (service optionnel, non démarré par `db:up`).

Les secrets et les URLs de production ne doivent pas être écrits dans ce dossier. Les variables correspondantes sont documentées dans `.env.example`.
