# LE MARCHÉ CHEZ MOI

Plateforme e-commerce multi-catégories pour le lancement en **Côte d’Ivoire** (devise de lancement **XOF**, langue **française**).

Ce dépôt contient le **scaffold complet du monorepo** demandé : Next.js, NestJS, Prisma/PostgreSQL, Redis, les packages partagés, le modèle de données, les migrations initiales, les tests unitaires et la documentation. Il s’agit d’une base buildable, pas encore d’un tunnel de commande complet.

## 1. Stack et architecture

```text
apps/web   Next.js App Router + Tailwind + composants partagés
apps/api   NestJS + Prisma + JWT/cookie HttpOnly + RBAC + Stripe skeleton
packages/  types TS, composants React/Tailwind, configuration lint/format
prisma/    schéma PostgreSQL + migrations
 infra/    place pour les configurations d’infrastructure évolutives
docs/      PRD, TRD et contrat API
docker-compose.yml  PostgreSQL 16, Redis 7, Meilisearch optionnel
```

- **API authoritative** : les prix, stocks, rôles et statuts de paiement sont lus ou recalculés côté serveur.
- **Données pilotées par l’administration** : catégories, produits, pages, menus, bannières et réglages sont en base ; aucun redéploiement n’est nécessaire pour publier du contenu.
- **Monolithe modulaire d’abord** : les modules peuvent évoluer vers des services séparés sans changer le modèle de données.
- **Traçabilité** : les écritures sensibles sont journalisées dans `AuditLog`.

## 2. Prérequis

- Node.js **20.18.1** (voir `.nvmrc`) et npm 10+
- Docker avec Compose pour PostgreSQL/Redis en local (facultatif pour compiler le code)
- Un compte Stripe sandbox pour tester les paiements carte

```bash
nvm use
npm install
cp .env.example .env
# Générer une valeur JWTunique, puis renseigner les variables dans .env.
openssl rand -hex 32
```

Ne commitez jamais `.env`. Les valeurs de `.env.example` sont des placeholders, pas des secrets de production.

## 3. Démarrage local

```bash
# PostgreSQL + Redis
npm run db:up

# Client Prisma et migration initiale
npm run prisma:generate
npm run prisma:migrate:deploy

# API sur 0.0.0.0:4000 et web sur 0.0.0.0:3000
npm run dev
```

En développement, l’API expose :

- API : `http://localhost:4000/api`
- Documentation Swagger : `http://localhost:4000/api/docs`
- Healthcheck : `http://localhost:4000/api/health`
- Web : `http://localhost:3000`

Le navigateur appelle le proxy relatif `/api/*` de Next.js. `API_INTERNAL_URL` est réservé au serveur Next.js ; ne l’exposez pas comme variable `NEXT_PUBLIC_*`. Les pages CMS publiées sont rendues sur `/:slug` à partir de leur version en base.

Pour lancer les processus séparément :

```bash
npm run dev:api
npm run dev:web
```

## 4. Vérifications

```bash
npm run prisma:validate
npm run typecheck
npm test
npm run build
```

Les tests unitaires couvrent notamment le calcul serveur des totaux, la pagination et la cohérence du référentiel RBAC. Les tests d’intégration PostgreSQL et les tests E2E Playwright sont à ajouter avec les lots fonctionnels suivants.

## 5. API déjà scaffoldée

Toutes les routes sont préfixées par `/api`. Les réponses de succès et d’erreur utilisent l’enveloppe décrite dans [docs/API.md](docs/API.md).

| Route | Accès | Fonction |
|---|---|---|
| `POST /auth/register` | public | inscription avec mot de passe haché bcrypt |
| `POST /auth/login` | public | crée un cookie HttpOnly ; le jeton n’est pas renvoyé dans le JSON |
| `GET /auth/me` | authentifié | utilisateur, rôles et permissions rechargés en base |
| `GET /catalog/categories` | public | catégories actives |
| `GET /catalog/products` | public | produits publiés, recherche, prix et stock serveur |
| `GET /catalog/products/:slug` | public | fiche produit publiée |
| `GET/POST /catalog/admin/products` | `products:write` | lecture/création administrative en brouillon |
| `PATCH /catalog/admin/products/:id` | `products:write` | mise à jour et audit produit |
| `POST /catalog/admin/categories` | `categories:write` | création de catégorie |
| `GET /cms/pages/:slug` | public | page publiée avec sa version immuable |
| `GET /cms/menus/:code` | public | menu actif |
| `GET /cms/banners` | public | bannières publiées et actives |
| `GET/POST /cms/admin/pages` | `cms:read` / `cms:write` | gestion des pages et versions |
| `POST /cms/admin/pages/:id/publish` | `pages:publish` | publication explicite |
| `GET /cms/admin/settings`, `PUT /cms/admin/settings/:key` | `settings:manage` | réglages d’administration |
| `GET /payments/methods` | public | moyens de paiement activés, sans clés secrets |
| `POST /payments/stripe/intent` | authentifié | intention Stripe avec total recalculé depuis la commande persistée |
| `POST /payments/stripe/webhook` | public + signature Stripe | vérification du webhook et traçabilité du paiement |
| `GET /health` | public | état de l’API |

Les routes d’administration sont également protégées par le garde global JWT et par `PermissionsGuard`. Les rôles/permissions initiaux sont amorcés depuis `DEFAULT_ROLE_PERMISSIONS`.

## 6. Modèle de données et migrations

Le schéma complet se trouve dans [`prisma/schema.prisma`](prisma/schema.prisma). Il couvre les domaines identité/RBAC, catalogue, prix/promotions, stocks/approvisionnements, panier/commandes, paiements, livraison, CMS, assistant et audit.

Conventions importantes :

- les montants sont des **entiers en unités mineures** (`Int`) ;
- XOF a `minorUnits = 0` ;
- les prix et les instantanés de commande sont figés côté serveur ;
- les mouvements de stock sont append-only dans le modèle cible ;
- aucun mot de passe ou secret n’est stocké en clair.

La migration initiale est [`prisma/migrations/20261224000000_init/migration.sql`](prisma/migrations/20261224000000_init/migration.sql).

Pour toute évolution du schéma :

```bash
npm run prisma:migrate -- --name description_de_la_migration
npm run prisma:validate
npm test
```

Ne pas utiliser `db push` en production. Vérifier la migration, les tests et la compatibilité des données avant de la déployer avec `prisma:migrate:deploy`.

## 7. Règles de sécurité et de données (TRD §22)

1. Ne jamais coder en dur les prix, promotions, catégories, textes de contenu, bannières ou coordonnées métier ; les charger depuis la base/administration.
2. Ne jamais faire confiance au navigateur pour un prix, un stock, un rôle ou un statut de paiement.
3. Ne jamais stocker de mot de passe en clair ; utiliser bcrypt et un cookie HttpOnly pour la session web.
4. Ne jamais considérer une capture d’écran ou une réponse cliente comme preuve de paiement : seul un webhook/provider vérifié fait foi.
5. L’assistant IA ne doit déclencher aucune action transactionnelle sans outil métier autorisé et confirmation explicite de l’utilisateur.
6. Toute modification du schéma doit accompagner une migration et des tests.
7. Documenter les variables dans `.env.example`, sans valeurs secrètes.

## 8. Ce qui reste à réaliser dans les lots suivants

Le scaffold ne simule pas les opérations critiques qui pourraient être unsafe :

- tunnel complet panier → commande → réservation de stock → livraison/retours ;
- adaptateurs Orange Money, MTN MoMo, Moov Money, Wave et remboursements ;
- téléversement de médias S3 et interface d’administration complète ;
- assistant IA avec outils métier et confirmation transactionnelle ;
- tests d’intégration base de données, E2E et charge.

Les modèles Prisma correspondants sont déjà présents pour ces lots. Les endpoints critiques non implémentés ne doivent pas être exposés comme s’ils étaient terminés.

## 9. Documentation

- [PRD produit](docs/PRD.md)
- [TRD technique](docs/TRD.md)
- [Contrat API](docs/API.md)
- [Schéma Prisma](prisma/schema.prisma)
