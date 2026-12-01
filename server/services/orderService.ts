import crypto from 'node:crypto';
import { Router, type Response } from 'express';
import type { CheckoutInput, Order } from '../../src/types/commerce';
import {
  calculateCartTotals,
  getNextOrderStatus,
  validateCheckoutInput,
  validateStockAvailability,
} from '../../src/utils/commerce';
import { attachOptionalAuth, type AuthenticatedRequest } from './authService';
import { resolveCartId } from './cartService';
import type { MicroservicesStore } from '../store';

export function createOrderRouter(store: MicroservicesStore): Router {
  const router = Router();
  router.use(attachOptionalAuth(store));

  router.get('/', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    const orders = store.getOrdersForScope(req.authUser?.id ?? null, cartId);
    res.json({ orders });
  });

  router.get('/:id', (req: AuthenticatedRequest, res: Response) => {
    const order = store.getOrderById(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const cartId = resolveCartId(req);
    const isOwner =
      (req.authUser && order.userId === req.authUser.id) || order.cartId === cartId;

    if (!isOwner) {
      res.status(403).json({ error: 'You do not have permission to view this order.' });
      return;
    }

    res.json({ order });
  });

  router.post('/', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    const cart = store.getCart(cartId);

    if (cart.items.length === 0) {
      res.status(400).json({ error: 'Your bag is empty. Add items before checking out.' });
      return;
    }

    const input: CheckoutInput = {
      customerName: typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '',
      email: typeof req.body?.email === 'string' ? req.body.email.trim() : '',
      phone: typeof req.body?.phone === 'string' ? req.body.phone.trim() : '',
      fulfillmentType: req.body?.fulfillmentType === 'pickup' ? 'pickup' : 'delivery',
      address: typeof req.body?.address === 'string' ? req.body.address.trim() : '',
      postalCode: typeof req.body?.postalCode === 'string' ? req.body.postalCode.trim() : '',
      pickupLocation:
        typeof req.body?.pickupLocation === 'string' ? req.body.pickupLocation.trim() : '',
      paymentMethod: req.body?.paymentMethod === 'cod' ? 'cod' : 'card',
      notes: typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 300) : undefined,
    };

    const validation = validateCheckoutInput(input);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Please complete all required checkout fields.',
        fieldErrors: validation.errors,
      });
      return;
    }

    const stockCheck = validateStockAvailability(cart.items, store.getInventoryMap());
    if (!stockCheck.ok) {
      const first = stockCheck.shortfalls[0];
      res.status(409).json({
        error: `Insufficient stock for ${first.name} (${first.available} available, ${first.requested} requested).`,
      });
      return;
    }

    const reserved = store.reserveInventory(
      cart.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    );
    if (!reserved) {
      res.status(409).json({ error: 'Stock changed while processing your order. Please review your bag.' });
      return;
    }

    const totals = calculateCartTotals(cart.items, cart.promoCode, input.fulfillmentType);
    const orderNumber = `ORD-${crypto.randomInt(1000, 9999)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const order: Order = {
      id: orderNumber,
      userId: req.authUser?.id ?? null,
      cartId,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      items: cart.items.map((i) => ({ ...i })),
      totals,
      promoCode: cart.promoCode,
      customerName: input.customerName,
      email: input.email,
      phone: input.phone,
      fulfillmentType: input.fulfillmentType,
      address: input.address,
      postalCode: input.postalCode,
      pickupLocation: input.pickupLocation,
      paymentMethod: input.paymentMethod,
      notes: input.notes,
    };

    store.addOrder(order);
    store.clearCart(cartId);

    store.emitEvent(
      'inventory-service',
      'inventory.reserved',
      `Reserved ${totals.itemCount} unit(s) for ${order.id}.`,
    );
    store.emitEvent(
      'order-service',
      'order.confirmed',
      `${order.id} placed by ${order.customerName} ($${totals.total.toFixed(2)} via ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card'}).`,
    );
    store.emitEvent(
      'notification-service',
      'receipt.dispatched',
      `Order confirmation queued for ${order.email}.`,
    );

    res.status(201).json({ order });
  });

  router.patch('/:id/advance', (req: AuthenticatedRequest, res: Response) => {
    const order = store.getOrderById(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const cartId = resolveCartId(req);
    const isOwner =
      (req.authUser && order.userId === req.authUser.id) || order.cartId === cartId;
    if (!isOwner) {
      res.status(403).json({ error: 'You do not have permission to update this order.' });
      return;
    }

    const nextStatus = getNextOrderStatus(order.status);
    const updated: Order = { ...order, status: nextStatus };
    store.updateOrder(updated);

    store.emitEvent(
      'order-service',
      'order.status_updated',
      `${order.id} moved to ${nextStatus}.`,
    );

    res.json({ order: updated });
  });

  return router;
}
