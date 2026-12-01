import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { createApiGateway } from './server/gateway';
import { MicroservicesStore } from './server/store';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const store = new MicroservicesStore();

  app.use(express.json({ limit: '256kb' }));

  // Mount CoffeeShop Microservices API Gateway
  app.use('/api', createApiGateway(store));

  // Fixed-path source archive download requested by user
  const sourceZipPath = path.resolve(process.cwd(), 'coffeeshop-by-kamran.zip');
  app.get('/download/coffeeshop-by-kamran.zip', (_req, res) => {
    if (!fs.existsSync(sourceZipPath)) {
      res.status(404).json({ error: 'Source archive is not available.' });
      return;
    }
    res.download(sourceZipPath, 'coffeeshop-by-kamran.zip');
  });

  const distPath = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (isProd) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CoffeeShop Microservices Platform listening on http://localhost:${PORT}`);
  });
}

startServer();
