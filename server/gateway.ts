import crypto from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { createAuthRouter } from './services/authService';
import { createCartRouter } from './services/cartService';
import { createCatalogRouter } from './services/catalogService';
import { createNotificationRouter } from './services/notificationService';
import { createOrderRouter } from './services/orderService';
import type { MicroservicesStore } from './store';

export function createApiGateway(store: MicroservicesStore): Router {
  const gateway = Router();

  const instrumentService = (serviceName: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
      const requestId = `req_${crypto.randomBytes(4).toString('hex')}`;
      const start = performance.now();

      res.setHeader('X-Gateway', 'CoffeeShop-API-Gateway');
      res.setHeader('X-Service-Name', serviceName);
      res.setHeader('X-Request-Id', requestId);

      res.on('finish', () => {
        const latencyMs = Math.max(0.2, Math.round((performance.now() - start) * 10) / 10);
        store.recordServiceMetric(serviceName, latencyMs);
      });

      next();
    };
  };

  gateway.use('/catalog', instrumentService('catalog-service'), createCatalogRouter(store));
  gateway.use('/cart', instrumentService('cart-service'), createCartRouter(store));
  gateway.use('/orders', instrumentService('order-service'), createOrderRouter(store));
  gateway.use('/auth', instrumentService('auth-service'), createAuthRouter(store));
  gateway.use(
    '/notifications',
    instrumentService('notification-service'),
    createNotificationRouter(store),
  );

  return gateway;
}
