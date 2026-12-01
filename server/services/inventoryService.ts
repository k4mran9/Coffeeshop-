import { Router, type Request, type Response } from 'express';
import { requireAuth, type AuthenticatedRequest } from './authService';
import type { MicroservicesStore } from '../store';

export function createInventoryRouter(store: MicroservicesStore): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    const products = store.getProducts();
    res.json({
      items: products.map((p) => ({
        productId: p.id,
        sku: p.sku,
        name: p.name,
        category: p.category,
        stock: p.stock,
        status: p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock',
      })),
    });
  });

  router.post('/restock', requireAuth(store), (req: AuthenticatedRequest, res: Response) => {
    const productId = typeof req.body?.productId === 'string' ? req.body.productId.trim() : '';
    const rawQty = Number(req.body?.quantity);
    const quantity = Number.isInteger(rawQty) ? rawQty : 0;

    if (!productId || quantity < 1 || quantity > 100) {
      res.status(400).json({ error: 'Provide a valid productId and restock quantity (1–100).' });
      return;
    }

    const product = store.getProductById(productId);
    if (!product) {
      res.status(404).json({ error: 'SKU not found in inventory.' });
      return;
    }

    const updatedStock = store.restockInventory(productId, quantity);
    store.emitEvent(
      'inventory-service',
      'inventory.restocked',
      `${req.authUser?.name || 'Roaster'} restocked ${product.name} (+${quantity}, now ${updatedStock}).`,
    );

    res.json({
      productId,
      sku: product.sku,
      stock: updatedStock,
    });
  });

  return router;
}
