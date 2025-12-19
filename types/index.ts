// User types
export type UserRole = 'guest' | 'user' | 'premium' | 'staff' | 'moderator' | 'admin';

export interface User {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

// Product types
export type ProductStatus = 'active' | 'discontinued' | 'pre_order' | 'coming_soon';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  short_description?: string;
  price: number;
  rrp?: number;
  cost_price?: number;
  stock_quantity: number;
  low_stock_threshold: number;
  game_system?: string;
  faction?: string;
  product_type?: string;
  status: ProductStatus;
  pre_order_date?: string;
  release_date?: string;
  weight?: number;
  images: string[];
  tags?: string[];
  created_at: string;
  updated_at: string;
}

// Order types
export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'ready_for_collection'
  | 'collected'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postal_code: string;
  country: string;
}

export interface Order {
  id: string;
  user_id?: string;
  status: OrderStatus;
  subtotal: number;
  shipping_cost: number;
  discount_amount: number;
  total: number;
  payment_status: PaymentStatus;
  payment_method?: string;
  stripe_payment_intent_id?: string;
  shipping_method?: string;
  shipping_address?: Address;
  billing_address?: Address;
  customer_email: string;
  customer_name: string;
  customer_phone?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id?: string;
  product_name: string;
  product_sku?: string;
  quantity: number;
  price: number;
  created_at: string;
}

// Booking types
export type BookingStatus = 'confirmed' | 'cancelled' | 'no_show' | 'completed';
export type TableStatus = 'available' | 'unavailable' | 'maintenance';

export interface GamingTable {
  id: string;
  name: string;
  size?: string;
  game_types?: string[];
  max_players: number;
  status: TableStatus;
  zone?: string;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  table_id?: string;
  date: string;
  time_slot: string;
  game_type?: string;
  player_count: number;
  status: BookingStatus;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Cart types
export interface CartItem {
  product_id: string;
  product: Product;
  quantity: number;
}

export interface Cart {
  id: string;
  user_id: string;
  items: CartItem[];
  created_at: string;
  updated_at: string;
}

// News types
export type NewsStatus = 'draft' | 'published' | 'archived';

export interface News {
  id: string;
  title: string;
  slug: string;
  content?: string;
  excerpt?: string;
  author_id?: string;
  featured_image?: string;
  status: NewsStatus;
  published_at?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

// Loyalty types
export type LoyaltyTier = 'bronze' | 'silver' | 'gold' | 'platinum';
export type TransactionType = 'earned' | 'redeemed' | 'expired' | 'bonus';

export interface LoyaltyPoints {
  id: string;
  user_id: string;
  points: number;
  lifetime_points: number;
  tier: LoyaltyTier;
  created_at: string;
  updated_at: string;
}

export interface PointsTransaction {
  id: string;
  user_id: string;
  points: number;
  transaction_type: TransactionType;
  description?: string;
  order_id?: string;
  created_at: string;
}

// Discount types
export type DiscountType = 'percentage' | 'fixed_amount';

export interface DiscountCode {
  id: string;
  code: string;
  description?: string;
  discount_type: DiscountType;
  discount_value: number;
  minimum_spend?: number;
  max_uses?: number;
  uses_count: number;
  valid_from?: string;
  valid_until?: string;
  active: boolean;
  created_at: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
