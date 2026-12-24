export type Locale = 'FR' | 'EN' | 'PT';
export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type OrderStatus =
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED';
export type PaymentStatus =
  | 'PENDING'
  | 'AUTHORIZED'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

/** Réponse de pagination standard (TRD §8 : pagination standardisée). */
export interface Pagination<T> {
  data: T[];
  meta: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

/** Enveloppe de réponse API standardisée. */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: Record<string, unknown>;
}

/** Codes de rôle initiaux (TRD §13.4). */
export type RoleCode =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'PRODUCT_MANAGER'
  | 'COMMERCIAL_MANAGER'
  | 'ACCOUNTANT'
  | 'DELIVERY_MANAGER'
  | 'CONTENT_MANAGER'
  | 'CUSTOMER_SERVICE'
  | 'CUSTOMER';
