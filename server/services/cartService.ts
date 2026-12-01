import { Router, type Request, type Response } from 'express';
import {
  calculateCartTotals,
  getPromoDiscountRate,
  normalizePromoCode,
  roundCurrency,
} from '../../src/utils/commerce';
import { attachOptionalAuth, type AuthenticatedRequest } from './authService';
import type { MicroservicesStore } from '../store';

export function resolveCartId(req: AuthenticatedRequest): string {
  if (req.authUser?.id) {
    return `user:${req.authUser.id}`;
  }
  const headerCartId = req.headers['x-cart-id'];
  if (typeof headerCartId === 'string' && /^[a-zA-Z0-9_-]{4,64}$/.test(headerCartId.trim())) {
    return `guest:${headerCartId.trim()}`;
  }
  return 'guest:default';
}

export function createCartRouter(store: MicroservicesStore): Router {
  const router = Router();
  router.use(attachOptionalAuth(store));

  const formatResponse = (cartId: string) => {
    const cart = store.getCart(cartId);
    return {
      cartId: cart.cartId,
      items: cart.items,
      promoCode: cart.promoCode,
      totals: calculateCartTotals(cart.items, cart.promoCode, 'delivery'),
    };
  };

  router.get('/', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    res.json(formatResponse(cartId));
  });

  router.post('/items', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    const productId = typeof req.body?.productId === 'string' ? req.body.productId.trim() : '';
    const variantId = typeof req.body?.variantId === 'string' ? req.body.variantId.trim() : '';
    const quantity = Number.isInteger(Number(req.body?.quantity)) ? Number(req.body.quantity) : 1;

    if (!productId || quantity < 1 || quantity > 20) {
      res.status(400).json({ error: 'Provide a valid product and quantity (1–20).' });
      return;
    }

    const product = store.getProductById(productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found in catalog.' });
      return;
    }

    const variant =
      product.variants.find((v) => v.id === variantId) || product.variants[0];
    const unitPrice = roundCurrency(Math.max(0.5, product.price + variant.priceDelta));
    const itemKey = `${product.id}::${variant.id}`;

    const cart = store.getCart(cartId);
    const existing = cart.items.find((i) => i.key === itemKey);
    const totalForProductInCart = cart.items
      .filter((i) => i.productId === product.id)
      .reduce((sum, i) => sum + i.quantity, 0);

    if (totalForProductInCart + quantity > product.stock) {
      res.status(409).json({
        error: `Only ${product.stock} left in stock for ${product.name}.`,
      });
      return;
    }

    if (existing) {
      existing.quantity += quantity;
      existing.unitPrice = unitPrice;
    } else {
      cart.items.push({
        key: itemKey,
        productId: product.id,
        sku: product.sku,
        name: product.name,
        variantId: variant.id,
        variantLabel: variant.label,
        unitPrice,
        quantity,
        imageUrl: product.imageUrl,
      });
    }

    store.saveCart(cart);
    store.emitEvent(
      'cart-service',
      'cart.item_added',
      `Added ${quantity} × ${product.name} (${variant.label}) to bag.`,
    );

    res.status(201).json(formatResponse(cartId));
  });

  router.patch('/items/:key', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    const key = decodeURIComponent(req.params.key);
    const quantity = Number.isInteger(Number(req.body?.quantity)) ? Number(req.body.quantity) : -1;

    if (quantity < 0 || quantity > 30) {
      res.status(400).json({ error: 'Quantity must be between 0 and 30.' });
      return;
    }

    const cart = store.getCart(cartId);
    const idx = cart.items.findIndex((i) => i.key === key);
    if (idx === -1) {
      res.status(404).json({ error: 'Item not found in bag.' });
      return;
    }

    if (quantity === 0) {
      const removed = cart.items.splice(idx, 1)[0];
      store.saveCart(cart);
      store.emitEvent('cart-service', 'cart.item_removed', `Removed ${removed.name} from bag.`);
      res.json(formatResponse(cartId));
      return;
    }

    const targetItem = cart.items[idx];
    const product = store.getProductById(targetItem.productId);
    const otherQty = cart.items
      .filter((i) => i.productId === targetItem.productId && i.key !== key)
      .reduce((sum, i) => sum + i.quantity, 0);

    if (product && otherQty + quantity > product.stock) {
      res.status(409).json({
        error: `Only ${product.stock} available in stock for ${product.name}.`,
      });
      return;
    }

    targetItem.quantity = quantity;
    store.saveCart(cart);
    res.json(formatResponse(cartId));
  });

  router.delete('/items/:key', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    const key = decodeURIComponent(req.params.key);
    const cart = store.getCart(cartId);
    const idx = cart.items.findIndex((i) => i.key === key);

    if (idx === -1) {
      res.status(404).json({ error: 'Item not found in bag.' });
      return;
    }

    const removed = cart.items.splice(idx, 1)[0];
    store.saveCart(cart);
    store.emitEvent('cart-service', 'cart.item_removed', `Removed ${removed.name} from bag.`);
    res.json(formatResponse(cartId));
  });

  router.post('/promo', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const normalized = normalizePromoCode(rawCode);
    const cart = store.getCart(cartId);

    if (!normalized) {
      cart.promoCode = null;
      store.saveCart(cart);
      res.json(formatResponse(cartId));
      return;
    }

    if (getPromoDiscountRate(normalized) === 0) {
      res.status(400).json({ error: 'Invalid promo code. Try KAMRAN15 or ROAST10.' });
      return;
    }

    cart.promoCode = normalized;
    store.saveCart(cart);
    store.emitEvent('cart-service', 'cart.promo_applied', `Applied promo code ${normalized}.`);
    res.json(formatResponse(cartId));
  });

  router.delete('/', (req: AuthenticatedRequest, res: Response) => {
    const cartId = resolveCartId(req);
    store.clearCart(cartId);
    res.json(formatResponse(cartId));
  });

  return router;
}
