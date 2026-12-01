export type ProductCategory = 'Espresso Bar' | 'Single Origin' | 'Bakery';

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  shortDescription: string;
  description: string;
  price: number;
  rating: number;
  reviewCount: number;
  origin: string;
  roastLevel: string;
  tastingNotes: string[];
  imageUrl: string;
  stock: number;
  featuredTag?: string;
  variants: ProductVariant[];
}

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
}

export interface CartTotals {
  subtotal: number;
  discountRate: number;
  discountAmount: number;
  taxAmount: number;
  deliveryFee: number;
  total: number;
  itemCount: number;
  freeDeliveryThreshold: number;
  amountToFreeDelivery: number;
}

export interface CartState {
  cartId: string;
  items: CartItem[];
  promoCode: string | null;
  totals: CartTotals;
}

export type FulfillmentType = 'delivery' | 'pickup';
export type PaymentMethod = 'card' | 'cod';
export type OrderStatus =
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Dispatch'
  | 'Delivered';

export interface CheckoutInput {
  customerName: string;
  email: string;
  phone: string;
  fulfillmentType: FulfillmentType;
  address: string;
  postalCode: string;
  pickupLocation: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface Order {
  id: string;
  userId: string | null;
  cartId: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  totals: CartTotals;
  promoCode: string | null;
  customerName: string;
  email: string;
  phone: string;
  fulfillmentType: FulfillmentType;
  address: string;
  postalCode: string;
  pickupLocation: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'roaster';
  createdAt: string;
}

export interface ServiceMetrics {
  name: string;
  routePrefix: string;
  responsibility: string;
  status: 'healthy';
  requestCount: number;
  avgLatencyMs: number;
  lastActiveAt: string;
}

export interface DomainEvent {
  id: string;
  timestamp: string;
  service: string;
  type: string;
  summary: string;
}

export interface CafeLocation {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  hours: string;
  phone: string;
  specialty: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}
