# TRD — LE MARCHÉ CHEZ MOI

**Version du scaffold :** 1.0

**Date :** 24 décembre 2026

**Cible :** Côte d’Ivoire, XOF, français

## 1. Objectifs techniques

Fournir une foundation buildable et extensible pour la plateforme e-commerce, avec :

- une API NestJS authoritative et un frontend Next.js ;
- PostgreSQL comme source de vérité via Prisma ;
- une administration pilotée par les données ;
- des contrôles serveur pour les prix, stocks, rôles et paiements ;
- des migrations versionnées et des tests ;
- une architecture modulaire capable d’évoluer progressivement.

## 2. Principes d’architecture

1. **Backend authoritative :** le navigateur ne décide jamais du prix, du stock, du rôle ou du statut de paiement.
2. **Données centralisées :** PostgreSQL/Prisma est la source de vérité métier.
3. **Séparation des responsabilités :** API, storefront, packages partagés et infrastructure.
4. **CMS data-driven :** le contenu mutable est en base et publié par versions.
5. **Sécurité par défaut :** guards globaux, validation, secrets hors du code et journal d’audit.
6. **Progressive scale :** monolithe modulaire d’abord, extraction de services seulement si nécessaire.
7. **Traçabilité :** opérations sensibles et événements de paiement journalisés.

## 3. Stack

| Couche | Technologie |
|---|---|
| Frontend | Next.js 14 App Router, React 18, TypeScript, Tailwind CSS |
| API | NestJS 10, Passport JWT, class-validator, Swagger |
| Base | PostgreSQL 16, Prisma 5.22 |
| Cache/tasks | Redis 7 (infrastructure fournie) |
| Recherche | Meilisearch optionnel |
| Paiements | Stripe skeleton ; adaptateurs locaux à ajouter |
| Stockage | S3-compatible pour les médias (configuration prévue) |
| Monorepo | npm workspaces |

## 4. Organisation du dépôt

```text
apps/
  api/                 API NestJS
  web/                 application Next.js
packages/
  config/              Prettier/ESLint partagés
  types/               contrats TypeScript et monnaie
  ui/                  composants React/Tailwind et thème
prisma/
  schema.prisma        modèle de données
  migrations/          migrations versionnées
docs/                  PRD, TRD, API
infra/                 configurations infrastructure évolutives
tests/                 tests transverse si nécessaire
```

## 5. Modules API

| Module | Responsabilité |
|---|---|
| `auth` | inscription, connexion, JWT/cookie, chargement des rôles |
| `catalog` | catégories, produits, variantes, prix/stock en lecture, writes admin |
| `cms` | pages versionnées, menus, bannières, réglages |
| `payments` | moyens activés, intention Stripe, webhook signé |
| `health` | healthcheck |
| `common` | Prisma, RBAC, decorators, guards, réponses, pagination, filtre d’erreurs |

Les modules commandes, stocks, livraison, assistant et reporting ont leurs modèles de données, mais leurs workflows complets sont des lots suivants.

## 6. Modèle de données Prisma

Le fichier [`../prisma/schema.prisma`](../prisma/schema.prisma) contient 65 modèles et 21 enumérations. Les groupes sont :

- **Configuration :** `Country`, `Currency`, `Language`, `TaxRule`.
- **Identité :** `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `Session`, `Address`.
- **Catalogue :** `Category`, `Brand`, `Product`, `ProductVariant`, `ProductImage`, `ProductAttribute`, `ProductAttributeValue`, `ProductTranslation`.
- **Prix :** `PriceList`, `VariantPrice`, `Promotion`, `PromotionTarget`, `Coupon`, `CouponRedemption`.
- **Stocks :** `Store`, `Warehouse`, `InventoryItem`, `StockMovement`, `StockLot`, `Supplier`, `PurchaseOrder`, `PurchaseOrderLine`, `GoodsReceipt`, `GoodsReceiptLine`.
- **Commandes :** `Cart`, `CartItem`, `Order`, `OrderItem`, `OrderStatusHistory`, `Invoice`, `Return`.
- **Paiements :** `PaymentMethod`, `PaymentAttempt`, `PaymentEvent`, `Refund`.
- **Livraison :** `DeliveryZone`, `DeliveryMethod`, `DeliveryRateRule`, `DeliverySlot`, `Shipment`, `ShipmentEvent`, `Courier`.
- **CMS :** `Page`, `PageVersion`, `Menu`, `MenuItem`, `MediaAsset`, `SiteSetting`, `CampaignBanner`.
- **Assistant/audit :** `AssistantSetting`, `AssistantSession`, `AssistantMessage`, `AssistantToolCall`, `AuditLog`.

### Conventions

- identifiants `cuid()` ;
- montants `Int` en unités mineures, jamais de flottant pour l’argent ;
- `Currency.minorUnits` définit le nombre de décimales (0 pour XOF) ;
- les prix de commande sont des instantanés ;
- les mouvements de stock sont append-only dans le modèle cible ;
- les versions de pages sont immuables et la publication pointe vers une version ;
- les secrets ne sont pas stockés en clair.

## 7. Contrat API

Les routes sont préfixées par `/api`. Le format commun est :

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

ou :

```json
{
  "success": false,
  "error": { "code": "...", "message": "...", "details": {} }
}
```

La pagination utilise `page`, `perPage` (maximum 100), `total` et `totalPages`. Le détail des routes est dans [API.md](API.md).

## 8. Authentification et RBAC

- JWT signé avec `JWT_SECRET`, expiré selon `JWT_ACCESS_TTL`.
- Connexion web par cookie `HttpOnly`, `SameSite=Lax`, `Secure` en production.
- Les rôles et permissions sont rechargés depuis PostgreSQL à chaque validation JWT.
- `JwtAuthGuard` est global ; seules les routes `@Public()` sont anonymes.
- `PermissionsGuard` exige toutes les permissions déclarées sur une route.
- Les permissions initiales et neuf rôles sont amorcés par `RbacSeedService`.
- Les mots de passe sont hachés avec bcrypt (coût 12).

## 9. Prix, stocks et commandes

- Les prix publics sont résolus depuis `VariantPrice` et une `PriceList` active, avec validité temporelle.
- Le stock disponible est calculé depuis `InventoryItem.onHand - reserved`.
- Le total Stripe est recalculé depuis les `OrderItem.lineTotal` persistés, les remises, taxes et frais de livraison ; il est comparé au total persisté.
- Le navigateur ne fournit qu’un `orderId` pour créer une intention de paiement.
- Les workflows de création de commande et de réservation de stock doivent utiliser des transactions et des verrous/vérifications de concurrence dans les lots suivants.

## 10. Paiements

- `POST /api/payments/stripe/intent` crée une intention uniquement si Stripe est configuré et si un moyen carte activé existe.
- Le montant et la devise proviennent de la commande persistée.
- `POST /api/payments/stripe/webhook` utilise le corps brut et `stripe-signature` avec `STRIPE_WEBHOOK_SECRET`.
- Un événement `payment_intent.succeeded` vérifié met à jour la tentative, crée un `PaymentEvent` avec hash du payload et journalise l’opération.
- Une capture d’écran, un callback client ou une réponse JSON non signée ne prouve jamais un paiement.
- Les autres providers et les remboursements sont à implémenter avec les mêmes garanties.

## 11. CMS et publication

- `PageVersion` contient le contenu JSON et le numéro de version.
- Une modification de page crée une nouvelle version et repasse la page en brouillon.
- `pages:publish` est nécessaire pour pointer `publishedVersionId` et passer la page en `PUBLISHED`.
- Les pages publiques, menus et bannières sont lus depuis PostgreSQL ; aucune publication ne nécessite de redéploiement.
- Les médias et leurs URLs publiques doivent être raccordés à un adaptateur S3 dans un lot ultérieur.

## 12. Assistant IA

Les tables assistant sont prévues pour les sessions, messages et appels d’outils. Les règles obligatoires :

- l’assistant ne peut pas exécuter une transaction directement ;
- un outil métier explicite est requis ;
- une confirmation utilisateur explicite est requise ;
- les arguments, statuts et résultats des outils sont tracés ;
- aucune action de paiement sans preuve provider vérifiée.

## 13. Infrastructure et configuration

`docker-compose.yml` fournit PostgreSQL 16, Redis 7 et Meilisearch optionnel. Les variables sont documentées dans `.env.example` :

- base : `DATABASE_URL`, `POSTGRES_*` ;
- application : `API_URL`, `API_INTERNAL_URL`, `CORS_ORIGINS`, `PORT` ;
- authentification : `JWT_SECRET`, TTL, nom/attributs du cookie ;
- paiements : clés provider et secrets webhook vides par défaut ;
- notifications, stockage S3, recherche et assistant.

Aucune valeur secrète réelle ne doit être commitée.

## 14. Migrations et tests

- La migration initiale est `prisma/migrations/20261224000000_init`.
- Toute modification du schéma impose une nouvelle migration et des tests.
- Commandes : `prisma:validate`, `prisma:generate`, `prisma:migrate`, `prisma:migrate:deploy`, `test`, `typecheck`, `build`.
- Les tests d’intégration base et E2E seront ajoutés avec les workflows fonctionnels.

## 15. Règles développeur (TRD §22)

1. Ne pas coder en dur les prix, promotions, catégories, textes, bannières ou coordonnées métier.
2. Toutes les données mutables proviennent de la base et de l’administration.
3. Ne pas faire confiance au navigateur pour prix, stock, rôle ou statut de paiement.
4. Ne pas stocker de mot de passe ou secret en clair.
5. Ne pas traiter une capture d’écran ou un retour client comme preuve de paiement.
6. L’assistant ne fait aucune action transactionnelle sans outil métier + confirmation explicite.
7. Écrire une migration et des tests pour chaque changement de schéma.
8. Documenter les variables d’environnement sans secrets et fournir un README.

## 16. Lots de construction

| Lot | Contenu |
|---|---|
| T0 | scaffold, infrastructure, schéma et migration initiale |
| T1 | identité, RBAC et administration |
| T2 | catalogue, prix, promotions et stocks |
| T3 | panier, commandes et paiements |
| T4 | livraison, factures et retours |
| T5 | CMS, médias et publication |
| T6 | assistant et outils transactionnels encadrés |
| T7 | reporting, exports et audit |
| T8 | tests E2E, performance et durcissement |
| T9 | préparation du lancement CI |

## 17. Critères d’acceptation techniques

- [x] monorepo et packages partagés ;
- [x] schéma Prisma complet et migration initiale ;
- [x] API NestJS buildable avec sécurité globale ;
- [x] frontend Next.js buildable ;
- [x] RBAC, audit et enveloppes API ;
- [x] CMS data-driven de base ;
- [x] Stripe skeleton avec total serveur et webhook signé ;
- [x] documentation et variables d’environnement ;
- [ ] workflows transactionnels complets et tests E2E.
