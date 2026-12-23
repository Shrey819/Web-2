export interface ProductVariant {
  code?: string;
  sku: string;
  group?: string;
  dimensions?: string;
  finish?: string;
  packing?: string;
  capacity?: string;
  mrp: number | null;
  mrpNote?: string;
  dlrRate?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brandSlug: string;
  categorySlug: string;
  subCategory: string;
  wefDate: string;
  cataloguePage: string;
  shortDescription: string;
  highlights: string[];
  variantColumns?: {
    packingLabel?: string;
    mrpLabel?: string;
  };
  variants: ProductVariant[];
  featured?: boolean;
}

export interface Category {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  accentColor: string;
  subCategories: string[];
}

export interface Brand {
  slug: string;
  name: string;
  tagline: string;
  specialty: string;
  badgeColor: string;
  featured: boolean;
  isPartnerShowcaseOnly?: boolean;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  state: string;
  role: string;
  address: string;
  phone: string;
  whatsapp: string;
  hours: string;
  specialties: string[];
}
