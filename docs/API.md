# API — LE MARCHÉ CHEZ MOI

Base locale de développement : `http://localhost:4000/api`

Documentation Swagger : `http://localhost:4000/api/docs`

> Les routes ci-dessous décrivent le scaffold. Les opérations non listées comme implémentées ne doivent pas être utilisées en production.

## 1. Enveloppes de réponse

### Succès

```json
{
  "success": true,
  "data": { "id": "..." },
  "meta": {}
}
```

### Erreur

```json
{
  "success": false,
  "error": {
    "code": "HTTP_404",
    "message": "Ressource introuvable",
    "details": []
  }
}
```

### Pagination

Les listes acceptent `page` (défaut 1) et `perPage` (défaut 20, maximum 100).

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 0,
    "totalPages": 1
  }
}
```

## 2. Authentification

### `POST /api/auth/register`

Public. Corps :

```json
{
  "email": "client@example.com",
  "password": "mot-de-passe-minimum-8-caracteres",
  "firstName": "Prénom",
  "lastName": "Nom"
}
```

Le mot de passe est haché avec bcrypt. Le rôle `CUSTOMER` est associé au compte.

### `POST /api/auth/login`

Public. Corps `{ "email": "...", "password": "..." }`.

En cas de succès, l’API définit un cookie HttpOnly (`lmcm_sid` par défaut). Le JSON de réponse ne contient pas le jeton. Le cookie est `Secure` lorsque `SESSION_COOKIE_SECURE=true`.

### `GET /api/auth/me`

Authentifié. Retourne l’identifiant, l’e-mail, les rôles et les permissions rechargés en base.

Un en-tête `Authorization: Bearer <jwt>` est également accepté pour les clients API.

## 3. Catalogue

### `GET /api/catalog/categories`

Public. Retourne les catégories actives et leurs enfants actifs.

### `GET /api/catalog/products`

Public. Paramètres :

- `search` : recherche insensible à la casse sur nom, description ou slug ;
- `categoryId` : filtre de catégorie ;
- `page`, `perPage` : pagination.

Seuls les produits `PUBLISHED` sont retournés. Les variantes et les prix sont résolus côté serveur. Le stock disponible est `onHand - reserved` pour chaque entrepôt.

### `GET /api/catalog/products/:slug`

Public. Retourne la fiche d’un produit publié.

### Administration catalogue

| Méthode et route | Permission |
|---|---|
| `GET /api/catalog/admin/products` | `products:write` |
| `POST /api/catalog/admin/products` | `products:write` |
| `PATCH /api/catalog/admin/products/:id` | `products:write` |
| `POST /api/catalog/admin/categories` | `categories:write` |

La création d’un produit le place en `DRAFT`. Les prix ne sont pas acceptés dans le DTO produit : ils sont gérés séparément dans les listes de prix. Les écritures sont journalisées dans `AuditLog`.

## 4. CMS

### Lectures publiques

- `GET /api/cms/pages/:slug?locale=FR`
- `GET /api/cms/menus/:code?locale=FR`
- `GET /api/cms/banners`

Seules les pages publiées avec une version publiée, les menus actifs et les bannières publiés dans leur période sont retournés.

Le frontend Next.js rend ces pages sur `/:slug`. Le format `contentJson` peut être une liste de blocs ou `{ "blocks": [...] }`, avec les types `heading`, `paragraph`, `list` et `image`. Le rendu utilise des composants React et n'injecte pas de HTML arbitraire.

### Administration CMS

| Méthode et route | Permission |
|---|---|
| `GET /api/cms/admin/pages` | `cms:read` |
| `POST /api/cms/admin/pages` | `cms:write` |
| `POST /api/cms/admin/pages/:id` | `cms:write` |
| `POST /api/cms/admin/pages/:id/publish` | `pages:publish` |
| `GET /api/cms/admin/settings` | `settings:manage` |
| `PUT /api/cms/admin/settings/:key` | `settings:manage` |

Une création de page contient `slug`, `title`, `locale` (`FR`, `EN` ou `PT`) et `contentJson`. Toute modification crée une nouvelle version et repasse la page en brouillon. La publication est une action séparée et auditée.

## 5. Paiements

### `GET /api/payments/methods`

Public. Retourne les moyens de paiement activés avec leurs métadonnées publiques, jamais les clés secrètes.

### `POST /api/payments/stripe/intent`

Authentifié. Corps :

```json
{ "orderId": "..." }
```

Le serveur :

1. vérifie que la commande appartient à l’utilisateur (sauf administrateur) ;
2. recalcule le total depuis les lignes et frais persistés ;
3. vérifie la cohérence avec `grandTotal` ;
4. crée une tentative `PaymentAttempt` ;
5. appelle Stripe avec le montant en unités mineures et la devise de la commande.

La réponse contient `paymentAttemptId`, `clientSecret`, `amount` et `currency`. Aucun montant ne doit être envoyé par le navigateur.

### `POST /api/payments/stripe/webhook`

Public, mais **obligatoirement protégé par la signature Stripe**. L’API lit le corps brut et utilise `STRIPE_WEBHOOK_SECRET` pour vérifier `stripe-signature`.

Seul un événement `payment_intent.succeeded` vérifié peut faire passer une tentative en `PAID` et confirmer une commande encore en `DRAFT`/`PENDING_PAYMENT`. Les événements sont dédupliqués et journalisés.

## 6. Healthcheck

`GET /api/health` retourne l’état de l’API. Il ne teste pas la connexion à PostgreSQL ; un test d’intégration dédié est prévu pour les lots suivants.

## 7. Erreurs et validation

- `class-validator` valide les DTO et retire les champs non déclarés (`whitelist`).
- Les erreurs HTTP sont normalisées par `AllExceptionsFilter`.
- Les permissions manquantes produisent une erreur 403.
- L’authentification manquante produit une erreur 401.
- Les erreurs 500 n’exposent pas de secrets ou de stack trace au client.

## 8. Exemples curl

```bash
# Healthcheck
curl http://localhost:4000/api/health

# Catalogue public
curl 'http://localhost:4000/api/catalog/products?perPage=10'

# Connexion (le cookie est stocké par curl)
curl -c /tmp/lmcm-cookies \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"..."}' \
  http://localhost:4000/api/auth/login

# Appel administrateur avec le cookie
curl -b /tmp/lmcm-cookies \
  http://localhost:4000/api/catalog/admin/products
```

Les exemples ne contiennent aucun secret réel. Remplacer les valeurs par des identifiants de test et ne jamais committer les cookies ou les réponses contenant des jetons.
