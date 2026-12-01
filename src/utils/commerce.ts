import type {
  CartItem,
  CartTotals,
  CheckoutInput,
  FulfillmentType,
  OrderStatus,
} from '../types/commerce';

export const FREE_DELIVERY_THRESHOLD = 25;
export const STANDARD_DELIVERY_FEE = 3.5;
export const TAX_RATE = 0.08;

export const PROMO_CODES: Record<string, number> = {
  KAMRAN15: 0.15,
  ROAST10: 0.1,
};

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'Confirmed',
  'Preparing',
  'Ready for Dispatch',
  'Delivered',
];

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function normalizePromoCode(code: string | null | undefined): string | null {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  return normalized.length > 0 ? normalized : null;
}

export function getPromoDiscountRate(code: string | null | undefined): number {
  const normalized = normalizePromoCode(code);
  if (!normalized) return 0;
  return PROMO_CODES[normalized] ?? 0;
}

export function calculateCartTotals(
  items: CartItem[],
  promoCode: string | null = null,
  fulfillmentType: FulfillmentType = 'delivery',
): CartTotals {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const discountRate = getPromoDiscountRate(promoCode);
  const discountAmount = roundCurrency(subtotal * discountRate);
  const taxableBase = Math.max(0, roundCurrency(subtotal - discountAmount));
  const taxAmount = roundCurrency(taxableBase * TAX_RATE);

  const qualifiesForFreeDelivery =
    itemCount === 0 ||
    fulfillmentType === 'pickup' ||
    taxableBase >= FREE_DELIVERY_THRESHOLD;

  const deliveryFee = qualifiesForFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const amountToFreeDelivery =
    fulfillmentType === 'pickup' || taxableBase >= FREE_DELIVERY_THRESHOLD
      ? 0
      : roundCurrency(FREE_DELIVERY_THRESHOLD - taxableBase);

  const total = roundCurrency(taxableBase + taxAmount + deliveryFee);

  return {
    subtotal,
    discountRate,
    discountAmount,
    taxAmount,
    deliveryFee,
    total,
    itemCount,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountToFreeDelivery,
  };
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutInput, string>>;
}

export function validateCheckoutInput(input: CheckoutInput): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutInput, string>> = {};

  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email || !emailPattern.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const phoneDigits = (input.phone || '').replace(/\D/g, '');
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Please enter a valid contact phone number.';
  }

  if (input.fulfillmentType === 'delivery') {
    if (!input.address || input.address.trim().length < 6) {
      errors.address = 'Please enter your street delivery address.';
    }
    if (!input.postalCode || input.postalCode.trim().length < 3) {
      errors.postalCode = 'Please enter a valid postal code.';
    }
  } else if (!input.pickupLocation || input.pickupLocation.trim().length < 2) {
    errors.pickupLocation = 'Please select a cafe pickup location.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateStockAvailability(
  items: Array<{ productId: string; name: string; quantity: number }>,
  inventoryMap: Record<string, number>,
): { ok: boolean; shortfalls: Array<{ productId: string; name: string; available: number; requested: number }> } {
  const requestedByProduct: Record<string, { name: string; quantity: number }> = {};

  for (const item of items) {
    if (!requestedByProduct[item.productId]) {
      requestedByProduct[item.productId] = { name: item.name, quantity: 0 };
    }
    requestedByProduct[item.productId].quantity += item.quantity;
  }

  const shortfalls: Array<{ productId: string; name: string; available: number; requested: number }> = [];

  for (const [productId, req] of Object.entries(requestedByProduct)) {
    const available = inventoryMap[productId] ?? 0;
    if (req.quantity > available) {
      shortfalls.push({
        productId,
        name: req.name,
        available,
        requested: req.quantity,
      });
    }
  }

  return {
    ok: shortfalls.length === 0,
    shortfalls,
  };
}

export function getNextOrderStatus(current: OrderStatus): OrderStatus {
  const index = ORDER_STATUS_SEQUENCE.indexOf(current);
  if (index === -1 || index >= ORDER_STATUS_SEQUENCE.length - 1) {
    return 'Delivered';
  }
  return ORDER_STATUS_SEQUENCE[index + 1];
}
