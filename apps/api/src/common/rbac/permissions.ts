/**
 * Référentiel central des permissions (RBAC côté serveur, TRD §12.2).
 * Toute permission est vérifiée par l'API pour chaque action sensible.
 * Format : "ressource:action".
 */
export const PERMISSIONS = {
  // Catalogue
  CATALOG_READ: 'catalog:read',
  CATEGORIES_WRITE: 'categories:write',
  BRANDS_WRITE: 'brands:write',
  PRODUCTS_WRITE: 'products:write',
  // Prix & promos
  PRICING_READ: 'pricing:read',
  PROMOTIONS_WRITE: 'promotions:write',
  COUPONS_WRITE: 'coupons:write',
  // Stocks & approvisionnements
  INVENTORY_READ: 'inventory:read',
  STOCK_ADJUST: 'stock:adjust',
  SUPPLIERS_WRITE: 'suppliers:write',
  PURCHASES_WRITE: 'purchases:write',
  // Commandes
  ORDERS_READ: 'orders:read',
  ORDERS_WRITE: 'orders:write',
  ORDERS_REFUND: 'orders:refund',
  // Paiements
  PAYMENTS_READ: 'payments:read',
  PAYMENTS_REFUND: 'payments:refund',
  // Livraison
  DELIVERY_WRITE: 'delivery:write',
  COURIERS_WRITE: 'couriers:write',
  // CMS
  CMS_READ: 'cms:read',
  CMS_WRITE: 'cms:write',
  PAGES_PUBLISH: 'pages:publish',
  MEDIA_MANAGE: 'media:manage',
  // Clients & support
  CUSTOMERS_READ: 'customers:read',
  CUSTOMERS_WRITE: 'customers:write',
  // Administration & sécurité
  USERS_WRITE: 'users:write',
  ROLES_MANAGE: 'roles:manage',
  SETTINGS_MANAGE: 'settings:manage',
  ASSISTANT_CONFIGURE: 'assistant:configure',
  REPORTS_READ: 'reports:read',
  EXPORTS_READ: 'exports:read',
  AUDIT_READ: 'audit:read',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/** Codes de rôle initiaux (TRD §13.4). */
export const ROLE_CODES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  PRODUCT_MANAGER: 'PRODUCT_MANAGER',
  COMMERCIAL_MANAGER: 'COMMERCIAL_MANAGER',
  ACCOUNTANT: 'ACCOUNTANT',
  DELIVERY_MANAGER: 'DELIVERY_MANAGER',
  CONTENT_MANAGER: 'CONTENT_MANAGER',
  CUSTOMER_SERVICE: 'CUSTOMER_SERVICE',
  CUSTOMER: 'CUSTOMER',
} as const;

/** Permissions par rôle par défaut (seed initial). */
export const DEFAULT_ROLE_PERMISSIONS: Record<string, Permission[]> = {
  [ROLE_CODES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLE_CODES.ADMIN]: Object.values(PERMISSIONS),
  [ROLE_CODES.PRODUCT_MANAGER]: [
    PERMISSIONS.CATALOG_READ,
    PERMISSIONS.CATEGORIES_WRITE,
    PERMISSIONS.BRANDS_WRITE,
    PERMISSIONS.PRODUCTS_WRITE,
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.STOCK_ADJUST,
    PERMISSIONS.SUPPLIERS_WRITE,
    PERMISSIONS.PURCHASES_WRITE,
    PERMISSIONS.CMS_READ,
  ],
  [ROLE_CODES.COMMERCIAL_MANAGER]: [
    PERMISSIONS.CATALOG_READ,
    PERMISSIONS.PRICING_READ,
    PERMISSIONS.PROMOTIONS_WRITE,
    PERMISSIONS.COUPONS_WRITE,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_WRITE,
    PERMISSIONS.DELIVERY_WRITE,
  ],
  [ROLE_CODES.ACCOUNTANT]: [
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.PAYMENTS_READ,
    PERMISSIONS.PAYMENTS_REFUND,
    PERMISSIONS.ORDERS_REFUND,
    PERMISSIONS.REPORTS_READ,
    PERMISSIONS.EXPORTS_READ,
  ],
  [ROLE_CODES.DELIVERY_MANAGER]: [
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_WRITE,
    PERMISSIONS.DELIVERY_WRITE,
    PERMISSIONS.COURIERS_WRITE,
    PERMISSIONS.INVENTORY_READ,
  ],
  [ROLE_CODES.CONTENT_MANAGER]: [
    PERMISSIONS.CMS_READ,
    PERMISSIONS.CMS_WRITE,
    PERMISSIONS.PAGES_PUBLISH,
    PERMISSIONS.MEDIA_MANAGE,
  ],
  [ROLE_CODES.CUSTOMER_SERVICE]: [
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_WRITE,
    PERMISSIONS.CUSTOMERS_READ,
    PERMISSIONS.CUSTOMERS_WRITE,
  ],
  [ROLE_CODES.CUSTOMER]: [],
};
