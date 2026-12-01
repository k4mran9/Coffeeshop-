import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Download, Package, RefreshCw, User, X } from 'lucide-react';
import {
  authApi,
  orderApi,
  setAuthToken,
} from '../api/client';
import type { Order, UserProfile } from '../types/commerce';
import { formatCurrency, ORDER_STATUS_SEQUENCE } from '../utils/commerce';

interface OrdersAndServicesModalProps {
  open: boolean;
  initialTab: 'orders' | 'account';
  user: UserProfile | null;
  onClose: () => void;
  onUserChange: (user: UserProfile | null) => void;
}

export function OrdersAndServicesModal({
  open,
  initialTab,
  user,
  onClose,
  onUserChange,
}: OrdersAndServicesModalProps) {
  const [tab, setTab] = useState<'orders' | 'account'>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await orderApi.list();
      setOrders(res.orders);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (tab === 'orders') loadOrders();
  }, [open, tab, loadOrders]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res =
        authMode === 'register'
          ? await authApi.register(authName, authEmail, authPassword)
          : await authApi.login(authEmail, authPassword);
      setAuthToken(res.token);
      onUserChange(res.user);
      setAuthPassword('');
      await loadOrders();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await authApi.logout();
    } finally {
      setAuthToken(null);
      onUserChange(null);
      await loadOrders();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Orders and Account"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#FAF8F5] rounded-xl border border-[#E7DFD6] shadow-2xl flex flex-col max-h-[88vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header & Tabs */}
        <div className="px-6 py-4 bg-white border-b border-[#E7DFD6] flex flex-wrap items-center justify-between gap-4">
          <div role="tablist" aria-label="Platform Views" className="flex items-center gap-1 p-1 bg-[#EFEAE2] rounded-lg">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'orders'}
              onClick={() => setTab('orders')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'orders' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#575049]'
              }`}
            >
              <Package className="w-3.5 h-3.5" aria-hidden="true" />
              <span>My Orders</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'account'}
              onClick={() => setTab('account')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'account' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#575049]'
              }`}
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Account</span>
            </button>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close console dialog"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#575049] hover:text-[#1C1917] hover:bg-[#F3EEE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                    Order Tracking
                  </h2>
                  <p className="text-xs text-[#575049] mt-1">
                    {user
                      ? `Showing orders linked to ${user.email} and your active session.`
                      : 'Showing orders placed during this session. Sign in to associate orders with your account.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadOrders}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#DED5CA] bg-white text-xs font-medium text-[#1C1917] hover:bg-[#F3EEE8] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>

              {loadingOrders ? (
                <p className="text-sm text-[#575049] py-8">Loading orders from Order Service...</p>
              ) : orders.length === 0 ? (
                <div className="p-10 text-center bg-white rounded-lg border border-[#E7DFD6]">
                  <p className="font-display text-lg text-[#1C1917]">No orders placed yet</p>
                  <p className="text-sm text-[#575049] mt-1">
                    Add coffee blends or pastries to your bag and complete checkout to track fulfillment live.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => {
                    const currentStepIdx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
                    return (
                      <div
                        key={order.id}
                        className="bg-white rounded-lg border border-[#E7DFD6] p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F0EAE2]">
                          <div>
                            <p className="font-mono text-sm font-semibold text-[#1C1917]">
                              {order.id}
                            </p>
                            <p className="text-xs text-[#6B635B] mt-0.5">
                              {new Date(order.createdAt).toLocaleString()} ·{' '}
                              {order.fulfillmentType === 'pickup'
                                ? `Pickup at ${order.pickupLocation}`
                                : `Delivery to ${order.address}`}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
                              {formatCurrency(order.totals.total)}
                            </span>
                          </div>
                        </div>

                        {/* Fulfillment Progress Steps */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {ORDER_STATUS_SEQUENCE.map((stage, idx) => {
                            const reached = idx <= currentStepIdx;
                            return (
                              <div
                                key={stage}
                                className={`px-3 py-2 rounded-md border text-xs ${
                                  reached
                                    ? 'border-[#C59B27] bg-[#FAF5E4] text-[#1C1917] font-semibold'
                                    : 'border-[#EDE7DF] bg-[#FAF8F5] text-[#8C8279]'
                                }`}
                              >
                                {idx + 1}. {stage}
                              </div>
                            );
                          })}
                        </div>

                        <ul className="text-xs text-[#4A433C] space-y-1">
                          {order.items.map((item) => (
                            <li key={item.key} className="flex justify-between">
                              <span>
                                {item.quantity} × {item.name} ({item.variantLabel})
                              </span>
                              <span className="tabular-nums font-medium text-[#1C1917]">
                                {formatCurrency(item.unitPrice * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ACCOUNT */}
          {tab === 'account' && (
            <div className="max-w-md mx-auto py-4">
              {user ? (
                <div className="bg-white rounded-lg border border-[#E7DFD6] p-6 space-y-4">
                  <p className="text-xs font-medium text-[#6F4E37]">
                    Authenticated via Auth Service
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                    {user.name}
                  </h2>
                  <p className="text-sm text-[#575049]">{user.email}</p>
                  <p className="text-xs text-[#6B635B]">
                    Session token verified via HMAC Bearer authentication in memory. You can now track your saved orders.
                  </p>
                  <div className="pt-3 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="px-4 py-2 rounded-md bg-[#1C1917] text-white text-xs font-semibold cursor-pointer"
                    >
                      View Orders
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="px-4 py-2 rounded-md border border-[#DED5CA] text-[#1C1917] hover:bg-[#F3EEE8] text-xs font-semibold cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg border border-[#E7DFD6] p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                      {authMode === 'register' ? 'Create Account' : 'Sign In'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError(null);
                        setAuthMode((m) => (m === 'register' ? 'login' : 'register'));
                      }}
                      className="text-xs font-medium text-[#6F4E37] hover:underline cursor-pointer"
                    >
                      {authMode === 'register' ? 'Have an account? Sign In' : 'New here? Create Account'}
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                    {authMode === 'register' && (
                      <div>
                        <label htmlFor="auth-name" className="block text-xs font-semibold text-[#1C1917] mb-1">
                          Full Name
                        </label>
                        <input
                          id="auth-name"
                          type="text"
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="Kamran"
                          className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-[#DED5CA] rounded-md"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="auth-email" className="block text-xs font-semibold text-[#1C1917] mb-1">
                        Email Address
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-[#DED5CA] rounded-md"
                      />
                    </div>

                    <div>
                      <label htmlFor="auth-password" className="block text-xs font-semibold text-[#1C1917] mb-1">
                        Password
                      </label>
                      <input
                        id="auth-password"
                        type="password"
                        required
                        minLength={6}
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full px-3.5 py-2 text-sm bg-[#FAF8F5] border border-[#DED5CA] rounded-md"
                      />
                    </div>

                    {authError && (
                      <p role="alert" className="text-xs text-red-700">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full py-2.5 rounded-md bg-[#1C1917] hover:bg-[#3A2B22] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                    >
                      {authBusy
                        ? 'Processing...'
                        : authMode === 'register'
                          ? 'Create Account'
                          : 'Sign In'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
