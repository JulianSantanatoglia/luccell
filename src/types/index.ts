export interface Category {
  id: string;
  slug: string;
  name: string;
  color: string;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
}

export interface Variant {
  id: string;
  color: string;
  colorHex: string;
  compatibleModel?: string;
  sku: string;
  stock: number;
}

export type IllustrationKind =
  | "case"
  | "case-clear"
  | "screen-glass"
  | "screen-hydrogel"
  | "plotter"
  | "charger-wall"
  | "charger-wireless"
  | "cable-lightning"
  | "cable-usbc"
  | "earbuds-tws"
  | "earbuds-wired"
  | "stand-car"
  | "stand-desk"
  | "popsocket"
  | "pack";

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  brandId: string;
  compatibleModels: string[];
  price: number;
  compareAtPrice?: number;
  variants: Variant[];
  featured?: boolean;
  bestSeller?: boolean;
  onSale?: boolean;
  tags: string[];
  illustration: IllustrationKind;
  active: boolean;
}

export type OrderStatus =
  | "pendiente"
  | "pagado"
  | "preparando"
  | "listo_para_recoger"
  | "enviado"
  | "entregado"
  | "cancelado";

export interface CartLine {
  productId: string;
  variantId: string;
  quantity: number;
}

export type FulfillmentMethod = "recogida" | "envio";

export interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minSubtotal: number;
  expiresAt: string | null;
  active: boolean;
  usageLimit: number | null;
  timesUsed: number;
}

export interface BusinessSettings {
  legalName: string;
  tradeName: string;
  nif: string;
  fiscalAddress: string;
  fiscalCity: string;
  fiscalZip: string;
  fiscalCountry: string;
  email: string;
  phone: string;
  vatRate: number;
  invoiceSeries: string;
  isTestData: boolean;
}

export interface Invoice {
  id: string;
  orderId: string;
  invoiceNumber: string;
  sequenceNumber: number;
  issuedAt: string;
  customerName: string | null;
  customerNif: string | null;
  baseAmount: number;
  vatRate: number;
  vatAmount: number;
  totalAmount: number;
  previousHash: string | null;
  hash: string;
  isTest: boolean;
  void: boolean;
}
