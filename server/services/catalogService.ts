import { Router, type Request, type Response } from 'express';
import type { MicroservicesStore } from '../store';

export function createCatalogRouter(store: MicroservicesStore): Router {
  const router = Router();

  router.get('/products', (req: Request, res: Response) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'All';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'featured';

    let products = store.getProducts();

    if (category && category !== 'All') {
      products = products.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.shortDescription.toLowerCase().includes(search) ||
          p.origin.toLowerCase().includes(search) ||
          p.tastingNotes.some((n) => n.toLowerCase().includes(search)),
      );
    }

    if (sort === 'price-asc') {
      products = [...products].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      products = [...products].sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      products = [...products].sort((a, b) => b.rating - a.rating);
    }

    res.json({
      products,
      categories: ['All', 'Espresso Bar', 'Single Origin', 'Bakery'],
      totalCount: products.length,
    });
  });

  router.get('/products/:id', (req: Request, res: Response) => {
    const product = store.getProductById(req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found in catalog.' });
      return;
    }
    res.json({ product });
  });

  return router;
}
