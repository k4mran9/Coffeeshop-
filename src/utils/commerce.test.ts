import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  getNextOrderStatus,
  getPromoDiscountRate,
  validateCheckoutInput,
  validateStockAvailability,
} from './commerce';
import type { CartItem } from '../types/commerce';

const sampleItems: CartItem[] = [
  {
    key: 'espresso::double',
    productId: 'espresso',
    sku: 'CS-ESP-01',
    name: 'Espresso',
    variantId: 'double',
    variantLabel: 'Double Shot',
    unitPrice: 3.0,
    quantity: 2,
    imageUrl: '/images/product_espresso_1795852729376.jpg',
  },
  {
    key: 'latte::regular',
    productId: 'latte',
    sku: 'CS-LAT-03',
    name: 'Latte',
    variantId: 'regular',
    variantLabel: '12 oz Ceramic',
    unitPrice: 4.5,
    quantity: 1,
    imageUrl: '/images/product_latte_1795852732716.jpg',
  },
];

test('calculateCartTotals computes subtotal, tax, and standard delivery under threshold', () => {
  const totals = calculateCartTotals(sampleItems, null, 'delivery');
  assert.equal(totals.subtotal, 10.5);
  assert.equal(totals.discountAmount, 0);
  assert.equal(totals.taxAmount, 0.84);
  assert.equal(totals.deliveryFee, 3.5);
  assert.equal(totals.total, 14.84);
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.amountToFreeDelivery, 14.5);
});

test('calculateCartTotals applies KAMRAN15 promo code and waives delivery on pickup', () => {
  assert.equal(getPromoDiscountRate('kamran15'), 0.15);
  const totals = calculateCartTotals(sampleItems, 'kamran15', 'pickup');
  assert.equal(totals.subtotal, 10.5);
  assert.equal(totals.discountAmount, 1.58);
  assert.equal(totals.taxAmount, 0.71);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.total, 9.63);
});

test('calculateCartTotals unlocks free delivery at $25 or more', () => {
  const largeOrder: CartItem[] = [
    {
      ...sampleItems[0],
      unitPrice: 18,
      quantity: 2,
    },
  ];
  const totals = calculateCartTotals(largeOrder, null, 'delivery');
  assert.equal(totals.subtotal, 36);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.amountToFreeDelivery, 0);
});

test('validateCheckoutInput rejects missing delivery fields and accepts valid pickup', () => {
  const invalid = validateCheckoutInput({
    customerName: 'A',
    email: 'invalid-email',
    phone: '123',
    fulfillmentType: 'delivery',
    address: '',
    postalCode: '',
    pickupLocation: '',
    paymentMethod: 'cod',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.address);
  assert.ok(invalid.errors.postalCode);

  const validPickup = validateCheckoutInput({
    customerName: 'Kamran Ali',
    email: 'kamran@example.com',
    phone: '555-234-5678',
    fulfillmentType: 'pickup',
    address: '',
    postalCode: '',
    pickupLocation: 'Downtown Roastery',
    paymentMethod: 'card',
  });
  assert.equal(validPickup.valid, true);
});

test('validateStockAvailability aggregates quantities across variants of same product', () => {
  const check = validateStockAvailability(
    [
      { productId: 'espresso', name: 'Espresso', quantity: 3 },
      { productId: 'espresso', name: 'Espresso', quantity: 4 },
    ],
    { espresso: 5 },
  );
  assert.equal(check.ok, false);
  assert.equal(check.shortfalls.length, 1);
  assert.equal(check.shortfalls[0].requested, 7);
  assert.equal(check.shortfalls[0].available, 5);
});

test('getNextOrderStatus advances monotonically and caps at Delivered', () => {
  assert.equal(getNextOrderStatus('Confirmed'), 'Preparing');
  assert.equal(getNextOrderStatus('Preparing'), 'Ready for Dispatch');
  assert.equal(getNextOrderStatus('Ready for Dispatch'), 'Delivered');
  assert.equal(getNextOrderStatus('Delivered'), 'Delivered');
});
