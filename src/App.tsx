import { useCallback, useEffect, useState } from 'react';
import { cartApi, catalogApi, notificationApi, orderApi } from './api/client';
import { AboutAndLocations } from './components/AboutAndLocations';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ContactSection } from './components/ContactSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MenuCatalog } from './components/MenuCatalog';
import { OrdersAndServicesModal } from './components/OrdersAndServicesModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import type {
  CafeLocation,
  CartState,
  CheckoutInput,
  Product,
  UserProfile,
} from './types/commerce';
import { calculateCartTotals } from './utils/commerce';

const EMPTY_CART: CartState = {
  cartId: '',
  items: [],
  promoCode: null,
  totals: calculateCartTotals([], null, 'delivery'),
};

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [locations, setLocations] = useState<CafeLocation[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleTab, setConsoleTab] = useState<'orders' | 'account'>('orders');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const res = await catalogApi.list({
        category: activeCategory,
        search: searchQuery.trim() || undefined,
        sort: sortBy,
      });
      setProducts(res.products);
    } catch (err) {
      setCatalogError(err instanceof Error ? err.message : 'Unable to load the menu right now.');
    } finally {
      setCatalogLoading(false);
    }
  }, [activeCategory, searchQuery, sortBy]);

  const fetchCart = useCallback(async () => {
    try {
      const res = await cartApi.get();
      setCart(res);
    } catch {
      // Initial empty cart fallback
    }
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    fetchCart();
    notificationApi
      .locations()
      .then((res) => setLocations(res.locations))
      .catch(() => {});
  }, [fetchCart]);

  const handleAddToBag = async (productId: string, variantId: string, quantity = 1) => {
    setAddingProductId(productId);
    try {
      const updated = await cartApi.addItem(productId, variantId, quantity);
      setCart(updated);
      const product = products.find((p) => p.id === productId);
      showToast(`Added ${product?.name ?? 'item'} to your bag.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add item to bag.');
      throw err;
    } finally {
      setAddingProductId(null);
    }
  };

  const handleQuickAdd = async (product: Product) => {
    const defaultVariant = product.variants[0]?.id ?? '';
    try {
      await handleAddToBag(product.id, defaultVariant, 1);
    } catch {
      // Toast already surfaced
    }
  };

  const handleUpdateQuantity = async (key: string, quantity: number) => {
    try {
      const updated = await cartApi.updateQuantity(key, quantity);
      setCart(updated);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update bag.');
    }
  };

  const handleRemoveItem = async (key: string) => {
    try {
      const updated = await cartApi.removeItem(key);
      setCart(updated);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove item.');
    }
  };

  const handleApplyPromo = async (code: string) => {
    const updated = await cartApi.applyPromo(code);
    setCart(updated);
  };

  const handleSubmitOrder = async (input: CheckoutInput) => {
    const { order } = await orderApi.create(input);
    await Promise.all([fetchCart(), fetchCatalog()]);
    showToast(`Order ${order.id} confirmed.`);
    return order;
  };

  const handleOpenConsole = (tab: 'orders' | 'account') => {
    setConsoleTab(tab);
    setConsoleOpen(true);
  };

  const handleUserChange = (nextUser: UserProfile | null) => {
    setUser(nextUser);
    fetchCart();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
      <Header
        bagCount={cart.totals.itemCount}
        onOpenBag={() => {
          setToast(null);
          setBagOpen(true);
        }}
        onOpenConsole={handleOpenConsole}
      />

      <main className="flex-1">
        <HeroSection />

        <MenuCatalog
          products={products}
          loading={catalogLoading}
          error={catalogError}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          addingProductId={addingProductId}
          onCategoryChange={setActiveCategory}
          onSearchChange={setSearchQuery}
          onSortChange={setSortBy}
          onQuickAdd={handleQuickAdd}
          onSelectProduct={setSelectedProduct}
          onRetry={fetchCatalog}
        />

        <AboutAndLocations locations={locations} />

        <ContactSection user={user} onOpenConsole={handleOpenConsole} />
      </main>

      <footer className="bg-white border-t border-[#EEE9E2] py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#78716C]">
          <span>&copy; 2026 CoffeeShop by Kamran · Demo project, no real orders are taken</span>
          <nav aria-label="Footer" className="flex items-center gap-6">
            <a href="#menu" className="hover:text-[#1C1917] transition-colors">Menu</a>
            <a href="#about" className="hover:text-[#1C1917] transition-colors">About</a>
            <a href="#locations" className="hover:text-[#1C1917] transition-colors">Locations</a>
            <a href="#contact" className="hover:text-[#1C1917] transition-colors">Contact</a>
          </nav>
        </div>
      </footer>

      {/* Modals & Slide-Over Drawer */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <CartCheckoutDrawer
        open={bagOpen}
        cart={cart}
        locations={locations}
        user={user}
        onClose={() => setBagOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onApplyPromo={handleApplyPromo}
        onSubmitOrder={handleSubmitOrder}
        onOpenOrders={() => handleOpenConsole('orders')}
      />

      <OrdersAndServicesModal
        open={consoleOpen}
        initialTab={consoleTab}
        user={user}
        onClose={() => setConsoleOpen(false)}
        onUserChange={handleUserChange}
      />

      {/* Non-blocking Live Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 px-4 py-3 rounded-lg bg-[#1C1917] text-white text-sm font-medium shadow-lg pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
