# Tests

## Commandes

```bash
npm run test:api          # Jest unit tests
npm run typecheck         # TypeScript dans tous les workspaces
npm run build             # builds NestJS, Next.js et packages
npm run prisma:validate   # validation du schéma Prisma
```

## Couverture actuelle

- calcul serveur des totaux de paiement (`apps/api/src/payments/order-total.spec.ts`) ;
- pagination et enveloppes (`apps/api/src/common/pagination.spec.ts`) ;
- cohérence du référentiel RBAC (`apps/api/src/common/rbac/permissions.spec.ts`).

## À ajouter avec les lots fonctionnels

- tests d’intégration PostgreSQL avec une base de test isolée et les migrations ;
- tests E2E Playwright pour le storefront, la connexion et l’administration ;
- tests de signature et de rejeu des webhooks Stripe ;
- tests de concurrence pour la réservation de stock et les coupons ;
- tests de non-régression pour chaque migration de schéma.

Ne pas utiliser la base de production pour les tests. Les fixtures ne doivent contenir aucun secret réel.
