import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  CafeLocation,
  CartItem,
  ContactSubmission,
  DomainEvent,
  Order,
  Product,
  ServiceMetrics,
} from '../src/types/commerce';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'roaster';
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface StoredCart {
  cartId: string;
  items: CartItem[];
  promoCode: string | null;
}

export interface PersistedData {
  inventory: Record<string, number>;
  users: StoredUser[];
  carts: Record<string, StoredCart>;
  orders: Order[];
  contacts: ContactSubmission[];
  events: DomainEvent[];
}

export const CATALOG_SEED: Omit<Product, 'stock'>[] = [
  {
    id: 'espresso',
    sku: 'CS-ESP-01',
    name: 'Espresso',
    category: 'Espresso Bar',
    shortDescription: 'Strong and bold double shot extracted with golden crema.',
    description:
      'Pulled at 9 bars from our signature dark-medium house blend. Expect syrupy cocoa body, toasted hazelnut aromatics, and a lingering sweet finish.',
    price: 3.0,
    rating: 4.8,
    reviewCount: 142,
    origin: 'Brazil & Colombia Blend',
    roastLevel: 'Medium-Dark',
    tastingNotes: ['Dark Chocolate', 'Toasted Hazelnut', 'Caramel'],
    imageUrl: '/images/product_espresso_1795852729376.jpg',
    featuredTag: 'House Favorite',
    variants: [
      { id: 'single', label: 'Single Shot (2 oz)', priceDelta: -0.5 },
      { id: 'double', label: 'Double Shot (3 oz)', priceDelta: 0 },
      { id: 'ristretto', label: 'Double Ristretto', priceDelta: 0.25 },
    ],
  },
  {
    id: 'cappuccino',
    sku: 'CS-CAP-02',
    name: 'Cappuccino',
    category: 'Espresso Bar',
    shortDescription: 'Classic Italian espresso balanced with velvety microfoam.',
    description:
      'Equal parts rich house espresso, steamed organic whole milk, and dense microfoam finished with a light dusting of raw Valrhona cocoa.',
    price: 4.0,
    rating: 4.7,
    reviewCount: 118,
    origin: 'Guatemala Antigua',
    roastLevel: 'Medium',
    tastingNotes: ['Velvet Milk', 'Roasted Almond', 'Raw Cocoa'],
    imageUrl: '/images/product_cappuccino_1795852731260.jpg',
    variants: [
      { id: 'classic-6oz', label: 'Traditional 6 oz', priceDelta: 0 },
      { id: 'large-10oz', label: 'Large 10 oz', priceDelta: 0.75 },
      { id: 'oat-milk', label: 'Oat Milk 8 oz', priceDelta: 0.85 },
    ],
  },
  {
    id: 'latte',
    sku: 'CS-LAT-03',
    name: 'Latte',
    category: 'Espresso Bar',
    shortDescription: 'Smooth double espresso folded into silky steamed milk.',
    description:
      'Hand-poured rosetta latte crafted with double-shot single-origin espresso and textured milk steamed to 145°F for natural sweetness.',
    price: 4.5,
    rating: 4.9,
    reviewCount: 204,
    origin: 'Colombia Huila',
    roastLevel: 'Medium',
    tastingNotes: ['Brown Sugar', 'Sweet Cream', 'Milk Chocolate'],
    imageUrl: '/images/product_latte_1795852732716.jpg',
    featuredTag: 'Best Seller',
    variants: [
      { id: 'regular-12oz', label: 'Hot 12 oz', priceDelta: 0 },
      { id: 'iced-16oz', label: 'Iced 16 oz', priceDelta: 0.5 },
      { id: 'vanilla-bean', label: 'Madagascar Vanilla 12 oz', priceDelta: 0.75 },
    ],
  },
  {
    id: 'house-coffee',
    sku: 'CS-BRW-04',
    name: 'House Brew Coffee',
    category: 'Single Origin',
    shortDescription: 'Freshly brewed daily pour-over from small-batch roasts.',
    description:
      'Slow-extracted through a fluted glass dripper to highlight bright clarity and clean aromatics. Brewed fresh every thirty minutes.',
    price: 2.5,
    rating: 4.6,
    reviewCount: 95,
    origin: 'Costa Rica Tarrazu',
    roastLevel: 'Light-Medium',
    tastingNotes: ['Honeycrisp Apple', 'Cane Sugar', 'Citrus Zest'],
    imageUrl: '/images/product_house_coffee_1795852732542.jpg',
    variants: [
      { id: 'cup-10oz', label: 'Tasting Cup 10 oz', priceDelta: 0 },
      { id: 'carafe-16oz', label: 'Glass Carafe 16 oz', priceDelta: 1.5 },
    ],
  },
  {
    id: 'ethiopia-yirgacheffe-beans',
    sku: 'CS-BNS-05',
    name: 'Ethiopia Yirgacheffe Whole Bean',
    category: 'Single Origin',
    shortDescription: 'Small-batch 340g roaster bag with floral bergamot clarity.',
    description:
      'Washed heirloom arabica grown at 2,100 meters in Yirgacheffe and roasted in 12kg batches on our cast-iron drum roaster. Ideal for pour-over or espresso.',
    price: 18.0,
    rating: 4.9,
    reviewCount: 76,
    origin: 'Yirgacheffe, Ethiopia',
    roastLevel: 'Light-Medium',
    tastingNotes: ['Jasmine Blossom', 'Bergamot', 'White Peach'],
    imageUrl: '/images/product_coffee_beans_1795852733140.jpg',
    featuredTag: 'Small Batch',
    variants: [
      { id: 'whole-340g', label: 'Whole Bean (340g)', priceDelta: 0 },
      { id: 'pour-over-grind', label: 'Pour-Over Grind (340g)', priceDelta: 0 },
      { id: 'espresso-grind', label: 'Espresso Grind (340g)', priceDelta: 0 },
      { id: 'bag-1kg', label: 'Roaster Bag (1 kg)', priceDelta: 28.0 },
    ],
  },
  {
    id: 'almond-croissant',
    sku: 'CS-BAK-06',
    name: 'Twice-Baked Almond Croissant',
    category: 'Bakery',
    shortDescription: 'Flaky cultured-butter pastry filled with toasted frangipane.',
    description:
      'Laminated over 72 hours using cultured Normandy butter, dipped in orange-blossom syrup, filled with house almond cream, and topped with toasted flaked almonds.',
    price: 4.25,
    rating: 4.8,
    reviewCount: 131,
    origin: 'In-House Morning Bakery',
    roastLevel: 'Baked Daily 5:30 AM',
    tastingNotes: ['Cultured Butter', 'Toasted Almond', 'Orange Blossom'],
    imageUrl: '/images/product_almond_croissant_1795852735469.jpg',
    variants: [
      { id: 'single', label: 'Single Pastry', priceDelta: 0 },
      { id: 'box-4', label: 'Morning Box of 4', priceDelta: 11.75 },
    ],
  },
];

export const INITIAL_INVENTORY: Record<string, number> = {
  espresso: 48,
  cappuccino: 42,
  latte: 55,
  'house-coffee': 60,
  'ethiopia-yirgacheffe-beans': 18,
  'almond-croissant': 14,
};

export const CAFE_LOCATIONS: CafeLocation[] = [
  {
    id: 'downtown-roastery',
    name: 'Downtown Roastery & Flagship',
    neighborhood: 'Arts District',
    address: '418 Mercer Avenue, Suite 100',
    hours: 'Daily · 6:30 AM – 8:00 PM',
    phone: '(555) 214-8900',
    specialty: 'Cast-iron small-batch roasting bar & quiet oak workspaces',
  },
  {
    id: 'heritage-conservatory',
    name: 'Heritage Bakery & Espresso Bar',
    neighborhood: 'Old Quarter',
    address: '92 Linden Street',
    hours: 'Mon–Sun · 7:00 AM – 7:00 PM',
    phone: '(555) 214-8912',
    specialty: 'Morning laminated pastries & manual pour-over flights',
  },
  {
    id: 'riverside-kiosk',
    name: 'Riverside Express Window',
    neighborhood: 'Waterfront Promenade',
    address: '15 Pier Walk North',
    hours: 'Tue–Sun · 7:30 AM – 5:30 PM',
    phone: '(555) 214-8945',
    specialty: 'Rapid mobile order pickup & seasonal cold brew on tap',
  },
];

export interface ServiceDefinition {
  name: string;
  routePrefix: string;
  responsibility: string;
}

export const SERVICE_REGISTRY: ServiceDefinition[] = [
  {
    name: 'catalog-service',
    routePrefix: '/api/catalog',
    responsibility: 'Product catalog, tasting notes, variants, and search filtering',
  },
  {
    name: 'inventory-service',
    routePrefix: '/api/inventory',
    responsibility: 'Real-time SKU stock levels, atomic reservations, and restocking',
  },
  {
    name: 'cart-service',
    routePrefix: '/api/cart',
    responsibility: 'Session bags, promo code pricing, and canonical subtotal computation',
  },
  {
    name: 'order-service',
    routePrefix: '/api/orders',
    responsibility: 'Checkout validation, payment capture, and fulfillment state tracking',
  },
  {
    name: 'auth-service',
    routePrefix: '/api/auth',
    responsibility: 'Scrypt password hashing, identity registration, and Bearer token verification',
  },
  {
    name: 'notification-service',
    routePrefix: '/api/notifications',
    responsibility: 'Customer inquiries, cafe directory, and order receipt dispatches',
  },
];

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export class MicroservicesStore {
  private readonly persistPath: string | null;
  private data: PersistedData;
  private readonly metrics: Record<
    string,
    { requestCount: number; totalLatencyMs: number; lastActiveAt: string }
  >;

  constructor(persistPath: string | null = path.resolve(process.cwd(), '.data', 'store.json')) {
    this.persistPath = persistPath;
    this.metrics = {};
    const bootTime = new Date().toISOString();

    for (const svc of SERVICE_REGISTRY) {
      this.metrics[svc.name] = {
        requestCount: 0,
        totalLatencyMs: 0,
        lastActiveAt: bootTime,
      };
    }

    this.data = this.loadInitialData();
  }

  private loadInitialData(): PersistedData {
    if (this.persistPath && fs.existsSync(this.persistPath)) {
      try {
        const raw = fs.readFileSync(this.persistPath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<PersistedData>;
        return {
          inventory: { ...INITIAL_INVENTORY, ...(parsed.inventory || {}) },
          users: Array.isArray(parsed.users) ? parsed.users : [],
          carts: parsed.carts && typeof parsed.carts === 'object' ? parsed.carts : {},
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
          events: Array.isArray(parsed.events) ? parsed.events : [],
        };
      } catch {
        // Fallback to clean seed if persisted file is corrupted
      }
    }

    return {
      inventory: { ...INITIAL_INVENTORY },
      users: [],
      carts: {},
      orders: [],
      contacts: [],
      events: [
        {
          id: `evt-${crypto.randomBytes(4).toString('hex')}`,
          timestamp: new Date().toISOString(),
          service: 'api-gateway',
          type: 'gateway.started',
          summary: 'CoffeeShop Microservices Gateway initialized with 6 active services.',
        },
      ],
    };
  }

  private persist(): void {
    if (!this.persistPath) return;
    try {
      const dir = path.dirname(this.persistPath);
      fs.mkdirSync(dir, { recursive: true });
      const tmpPath = `${this.persistPath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), 'utf-8');
      fs.renameSync(tmpPath, this.persistPath);
    } catch {
      // Non-fatal persistence fallback in read-only environments
    }
  }

  getProducts(): Product[] {
    return CATALOG_SEED.map((item) => ({
      ...item,
      stock: this.data.inventory[item.id] ?? 0,
    }));
  }

  getProductById(id: string): Product | undefined {
    const found = CATALOG_SEED.find((item) => item.id === id);
    if (!found) return undefined;
    return {
      ...found,
      stock: this.data.inventory[found.id] ?? 0,
    };
  }

  getInventoryMap(): Record<string, number> {
    return { ...this.data.inventory };
  }

  reserveInventory(items: Array<{ productId: string; quantity: number }>): boolean {
    const needed: Record<string, number> = {};
    for (const item of items) {
      needed[item.productId] = (needed[item.productId] || 0) + item.quantity;
    }

    for (const [productId, qty] of Object.entries(needed)) {
      if ((this.data.inventory[productId] ?? 0) < qty) {
        return false;
      }
    }

    for (const [productId, qty] of Object.entries(needed)) {
      this.data.inventory[productId] = (this.data.inventory[productId] ?? 0) - qty;
    }

    this.persist();
    return true;
  }

  restockInventory(productId: string, delta: number): number | null {
    if (!(productId in this.data.inventory)) return null;
    this.data.inventory[productId] = Math.max(0, this.data.inventory[productId] + delta);
    this.persist();
    return this.data.inventory[productId];
  }

  getCart(cartId: string): StoredCart {
    if (!this.data.carts[cartId]) {
      this.data.carts[cartId] = { cartId, items: [], promoCode: null };
    }
    return this.data.carts[cartId];
  }

  saveCart(cart: StoredCart): void {
    this.data.carts[cart.cartId] = cart;
    this.persist();
  }

  clearCart(cartId: string): void {
    this.data.carts[cartId] = { cartId, items: [], promoCode: null };
    this.persist();
  }

  findUserByEmail(email: string): StoredUser | undefined {
    const normalized = email.trim().toLowerCase();
    return this.data.users.find((u) => u.email === normalized);
  }

  findUserById(id: string): StoredUser | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  createUser(name: string, email: string, password: string): StoredUser {
    const { hash, salt } = hashPassword(password);
    const user: StoredUser = {
      id: `usr-${crypto.randomBytes(6).toString('hex')}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'customer',
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(user);
    this.persist();
    return user;
  }

  addOrder(order: Order): void {
    this.data.orders.unshift(order);
    this.persist();
  }

  updateOrder(order: Order): void {
    const idx = this.data.orders.findIndex((o) => o.id === order.id);
    if (idx !== -1) {
      this.data.orders[idx] = order;
      this.persist();
    }
  }

  getOrdersForScope(userId: string | null, cartId: string | null): Order[] {
    return this.data.orders.filter((order) => {
      if (userId && order.userId === userId) return true;
      if (cartId && order.cartId === cartId) return true;
      return false;
    });
  }

  getOrderById(id: string): Order | undefined {
    return this.data.orders.find((o) => o.id === id);
  }

  addContactSubmission(submission: ContactSubmission): void {
    this.data.contacts.unshift(submission);
    this.persist();
  }

  getContactSubmissions(): ContactSubmission[] {
    return [...this.data.contacts];
  }

  emitEvent(service: string, type: string, summary: string): DomainEvent {
    const event: DomainEvent = {
      id: `evt-${crypto.randomBytes(4).toString('hex')}`,
      timestamp: new Date().toISOString(),
      service,
      type,
      summary,
    };
    this.data.events.unshift(event);
    if (this.data.events.length > 40) {
      this.data.events = this.data.events.slice(0, 40);
    }
    this.persist();
    return event;
  }

  getEvents(limit = 20): DomainEvent[] {
    return this.data.events.slice(0, limit);
  }

  recordServiceMetric(serviceName: string, latencyMs: number): void {
    if (!this.metrics[serviceName]) {
      this.metrics[serviceName] = {
        requestCount: 0,
        totalLatencyMs: 0,
        lastActiveAt: new Date().toISOString(),
      };
    }
    this.metrics[serviceName].requestCount += 1;
    this.metrics[serviceName].totalLatencyMs += latencyMs;
    this.metrics[serviceName].lastActiveAt = new Date().toISOString();
  }

  getServiceHealth(): ServiceMetrics[] {
    return SERVICE_REGISTRY.map((svc) => {
      const m = this.metrics[svc.name];
      const avgLatencyMs =
        m.requestCount > 0
          ? Math.round((m.totalLatencyMs / m.requestCount) * 10) / 10
          : 0;
      return {
        ...svc,
        status: 'healthy',
        requestCount: m.requestCount,
        avgLatencyMs,
        lastActiveAt: m.lastActiveAt,
      };
    });
  }
}
