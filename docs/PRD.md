# PRD — LE MARCHÉ CHEZ MOI

**Version du scaffold :** 1.0

**Date :** 24 décembre 2026

**Marché de lancement :** Côte d’Ivoire

**Devise / langue :** XOF / français

> Ce document décrit le produit et les critères d’acceptation du scaffold. Les fonctions marquées « scaffold » ont une base technique, mais ne constituent pas une mise en production complète.

## 1. Vision produit

LE MARCHÉ CHEZ MOI est une marketplace e-commerce qui rapproche les producteurs, commerçants et clients ivoiriens. Elle doit permettre de découvrir des produits locaux et importés, de comparer les conditionnements, de commander avec des moyens de paiement adaptés au marché et de suivre une commande jusqu’à sa livraison.

La plateforme doit être **pilotée par les données** : une équipe commerciale ou de contenu doit pouvoir modifier le catalogue, les prix, les promotions, les pages et les bannières sans modification du code ni redéploiement.

## 2. Objectifs

1. Offrir un catalogue clair, multicatégories et multilingue à terme.
2. Permettre une commande fiable, avec prix, stock et paiement contrôlés par le serveur.
3. Proposer des moyens de paiement locaux et internationaux sans stocker de données sensibles.
4. Donner aux équipes une administration complète pour le catalogue, les stocks, les commandes, le CMS et les utilisateurs.
5. Garantir la traçabilité des opérations sensibles et la protection des clients.
6. Prévoir une progression technique modulaire, du monolithe modulaire vers des services spécialisés si nécessaire.

## 3. Publics et rôles

| Role | Besoin principal |
|---|---|
| Client | Parcourir, rechercher, commander, suivre une commande, demander un retour |
| Gestionnaire produits | Catégories, produits, variantes, images, stocks et approvisionnements |
| Gestionnaire commercial | Prix, promotions, coupons, commandes et livraison |
| Comptable | Paiements, remboursements, factures et exports |
| Responsable livraison | Zones, créneaux, coursiers et expéditions |
| Responsable contenu | Pages versionnées, menus, médias et bannières |
| Service client | Clients, commandes et support |
| Administrateur | Configuration, rôles, paramètres et opérations sensibles |
| Super administrateur | Contrôle complet et gestion des accès |

Les rôles et permissions sont définis côté serveur dans la base et dans `apps/api/src/common/rbac/permissions.ts`.

## 4. Périmètre fonctionnel

### 4.1 Catalogue et expérience client

- arborescence de catégories et marques ;
- fiches produits avec descriptions, origines, attributs et traductions ;
- variantes avec SKU, code-barres, poids/volume/conditionnement ;
- images et médias administrés ;
- recherche et filtres ;
- prix réguliers/promotionnels avec période de validité ;
- stock disponible calculé côté API ;
- panier invité ou authentifié.

**État du scaffold :** lectures publiques, création/mise à jour administrative de base et composants storefront. Le tunnel panier complet reste à implémenter.

### 4.2 Prix, promotions et coupons

- listes de prix par pays/devise ;
- prix régulier et prix soldé en unités mineures entières ;
- promotions pourcentage, montant fixe, BOGO, livraison offerte et X_for_Y ;
- coupons avec limites d’usage, limites par utilisateur et période ;
- recalcul serveur à chaque étape sensible.

**État du scaffold :** modèle Prisma et contrats monétaires ; moteur promotionnel complet à réaliser.

### 4.3 Stocks et approvisionnements

- magasins et entrepôts ;
- stocks par variante/entrepôt, quantités réservées et endommagées ;
- mouvements de stock append-only ;
- lots, dates de péremption et quarantaines ;
- fournisseurs, commandes d’achat, réceptions et lignes.

**État du scaffold :** modèle de données. Les écritures de réservation/ajustement ne sont pas exposées comme terminées.

### 4.4 Commandes, paiement et livraison

- instantanés des produits, prix et adresse au moment de la commande ;
- statuts de commande et historique ;
- factures et retours ;
- paiements Orange Money, MTN MoMo, Moov Money, Wave, carte, PayPal, virement et paiement à la livraison ;
- webhooks vérifiés et événements de paiement ;
- remboursements partiels ou totaux avec autorisation ;
- zones, méthodes, tarifs, créneaux, expéditions, événements et coursiers.

**État du scaffold :** intention Stripe skeleton et webhook signé. Les autres adaptateurs et le tunnel commande/livraison restent à réaliser.

### 4.5 CMS et données éditoriales

- pages avec versions immuables et publication explicite ;
- menus et éléments de menu ;
- médias, réglages du site et bannières campagnées ;
- publication sans redéploiement.

**État du scaffold :** pages versionnées, menus/bannières en lecture, création/mise à jour/publication de pages et réglages administrés via API.

### 4.6 Assistant virtuel

L’assistant peut répondre à des questions et proposer des actions, mais :

- aucune action transactionnelle sans outil métier autorisé ;
- confirmation explicite de l’utilisateur avant toute écriture ;
- journal des appels d’outils et de leurs résultats ;
- aucune preuve de paiement déduite d’une capture d’écran ou d’une réponse cliente.

**État du scaffold :** modèles `AssistantSetting`, `AssistantSession`, `AssistantMessage`, `AssistantToolCall` et règles documentées. L’assistant conversationnel n’est pas activé par défaut.

## 5. Parcours utilisateur cibles

1. **Découverte :** le client ouvre le storefront, filtre les catégories et consulte une fiche produit.
2. **Achat :** il choisit une variante, vérifie le prix et le stock serveur, puis passe commande.
3. **Paiement :** il choisit un moyen de paiement ; le serveur crée la tentative et le provider confirme par webhook.
4. **Suivi :** le client consulte les statuts et l’historique de sa commande.
5. **Administration :** une équipe autorisée modifie le catalogue ou publie une page ; les changements sont audités et visibles sans redéploiement.

## 6. Exigences non fonctionnelles

- **Sécurité par défaut :** authentification globale, autorisation par permission, validation des entrées, secrets hors du dépôt.
- **Intégrité :** transactions pour les opérations critiques, totaux en entiers, clés uniques et contraintes de base.
- **Traçabilité :** journal d’audit pour les écritures sensibles et événements de paiement.
- **Performance :** pagination, index PostgreSQL, cache Redis pour les usages prévus, recherche Meilisearch optionnelle.
- **Internationalisation :** française au lancement, structures prêtes pour d’autres langues et devises.
- **Observabilité :** healthcheck, logs structurés et variables d’erreur documentées.
- **Testabilité :** migrations versionnées, tests unitaires et tests d’intégration/E2E pour les lots suivants.

## 7. Critères d’acceptation du scaffold

- [x] Monorepo npm avec Next.js, NestJS et packages partagés.
- [x] Schéma Prisma couvrant les domaines de la TRD et migration initiale.
- [x] API NestJS buildable avec guards globaux, RBAC et enveloppes de réponse.
- [x] Storefront Next.js buildable avec données catalogue/CMS en lecture.
- [x] Authentification avec mot de passe haché et cookie HttpOnly.
- [x] SKU, prix et stock serveur dans les lectures, et calcul de total Stripe.
- [x] CMS versionné avec publication explicite.
- [x] `.env.example` sans secret, `docker-compose.yml` et README.
- [x] Tests unitaires et vérifications TypeScript/build.
- [ ] Tunnel commande/stock/livraison complet.
- [ ] Adaptateurs de paiement locaux et remboursements complets.
- [ ] Interface d’administration complète et tests E2E.

## 8. Lots de livraison recommandés

- **T0 :** socle, infrastructure, modèle de données et migrations.
- **T1 :** identité, RBAC et administration des utilisateurs.
- **T2 :** catalogue, prix, promotions et stocks.
- **T3 :** panier, commandes et paiement.
- **T4 :** livraison, factures et retours.
- **T5 :** CMS, médias et publication.
- **T6 :** assistant et outils transactionnels encadrés.
- **T7 :** reporting, exports et audit.
- **T8 :** tests E2E, performance et durcissement.
- **T9 :** préparation du lancement en Côte d’Ivoire.
