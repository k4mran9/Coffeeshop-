import crypto from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import type { UserProfile } from '../../src/types/commerce';
import { verifyPassword, type MicroservicesStore, type StoredUser } from '../store';

const SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

interface TokenPayload {
  sub: string;
  email: string;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  authUser?: UserProfile;
}

function toPublicProfile(user: StoredUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function createAuthToken(user: StoredUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifyAuthToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, receivedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const receivedBuf = Buffer.from(receivedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (receivedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(receivedBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf-8'),
    ) as TokenPayload;
    if (!payload.sub || typeof payload.exp !== 'number' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function extractBearerUser(req: Request, store: MicroservicesStore): UserProfile | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyAuthToken(token);
  if (!payload) return null;
  const user = store.findUserById(payload.sub);
  return user ? toPublicProfile(user) : null;
}

export function attachOptionalAuth(store: MicroservicesStore) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    const user = extractBearerUser(req, store);
    if (user) {
      req.authUser = user;
    }
    next();
  };
}

export function requireAuth(store: MicroservicesStore) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = extractBearerUser(req, store);
    if (!user) {
      res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
      return;
    }
    req.authUser = user;
    next();
  };
}

export function createAuthRouter(store: MicroservicesStore): Router {
  const router = Router();

  router.post('/register', (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Please enter a valid name (2–80 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }
    if (store.findUserByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user = store.createUser(name, email, password);
    const token = createAuthToken(user);
    store.emitEvent('auth-service', 'user.registered', `New member account created for ${user.name}.`);

    res.status(201).json({
      token,
      user: toPublicProfile(user),
    });
  });

  router.post('/login', (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = store.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash, user.salt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createAuthToken(user);
    store.emitEvent('auth-service', 'user.authenticated', `${user.name} signed in via Bearer token.`);

    res.json({
      token,
      user: toPublicProfile(user),
    });
  });

  router.get('/me', requireAuth(store), (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.authUser });
  });

  router.post('/logout', attachOptionalAuth(store), (req: AuthenticatedRequest, res: Response) => {
    if (req.authUser) {
      store.emitEvent('auth-service', 'user.signed_out', `${req.authUser.name} ended their session.`);
    }
    res.json({ ok: true });
  });

  return router;
}
