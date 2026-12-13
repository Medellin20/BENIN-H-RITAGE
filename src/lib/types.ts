import type { Size } from "./brand";

export type Variant = {
  id: string;
  color_name: string;
  color_hex: string;
  size: Size;
  sku: string | null;
  stock: number;
};

export type Collection = { id: string; slug: string; name: string; description: string | null };

export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string | null;
  story: string | null;
  price: number;
  compare_at_price: number | null;
  category: string;
  collection: Collection | null;
  design: string;
  images: string[];
  model_url: string | null;
  tags: string[];
  featured: boolean;
  is_active: boolean;
  created_at: string;
  variants: Variant[];
};

export type OrderStatus = "pending" | "paid" | "preparing" | "shipped" | "delivered" | "cancelled";

export type Order = {
  id: string;
  order_number: string;
  user_id: string | null;
  email: string;
  status: OrderStatus;
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
  shipping_address: ShippingAddress | null;
  tracking_number: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  order_events?: { id: string; status: OrderStatus; note: string | null; created_at: string }[];
};

export type OrderItem = {
  id: string;
  product_id: string | null;
  variant_id: string | null;
  name: string;
  color: string;
  size: string;
  unit_price: number;
  quantity: number;
};

export type ShippingAddress = {
  full_name: string;
  phone: string;
  line1: string;
  city: string;
  country: string;
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "En attente de paiement",
  paid: "Payée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export const STATUS_FLOW: OrderStatus[] = ["paid", "preparing", "shipped", "delivered"];
