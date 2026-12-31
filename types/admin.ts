import type { Brand, Category, Product } from "./catalog";

export type AdminRole = "SUPER_ADMIN" | "ADMIN" | "CATALOG_MANAGER";

export interface AdminSession {
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export interface CategoryRecord extends Category {
  brandSlugs: string[];
}

export interface ProductRecord extends Product {
  imageUrl?: string;
  images?: string[];
  updatedAt?: string;
}

export type AuthProviderType = "EMAIL" | "GOOGLE" | "BOTH";

export interface UserRecord {
  id: string;
  customerCode: string;
  email: string;
  name: string;
  phone?: string;
  city?: string;
  address?: string;
  avatar?: string;
  googleSub?: string;
  role: "ADMIN" | "CUSTOMER";
  authProvider: AuthProviderType;
  hasPassword: boolean;
  wishlistCount?: number;
  ordersCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type OrderPaymentMethod = "COD" | "ONLINE";
export type OrderPaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type OrderStatus =
  | "QUOTE_REQUESTED"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_PICKUP"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItem {
  sku: string;
  code?: string;
  productSlug: string;
  productName: string;
  brandName: string;
  dimensions?: string;
  finish?: string;
  packing?: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId?: string;
  customerCode?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city: string;
  address: string;
  storeId: string;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: OrderPaymentStatus;
  paymentRef?: string;
  status: OrderStatus;
  expectedDeliveryDate?: string;
  deliveryNote?: string;
  fulfilledAt?: string;
  items: OrderItem[];
  subtotal: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreDatabase {
  products: ProductRecord[];
  categories: CategoryRecord[];
  brands: Brand[];
  orders: OrderRecord[];
  updatedAt: string;
}
