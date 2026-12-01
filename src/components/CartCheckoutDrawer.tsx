import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type {
  CafeLocation,
  CartState,
  CheckoutInput,
  FulfillmentType,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types/commerce';
import {
  calculateCartTotals,
  formatCurrency,
  validateCheckoutInput,
} from '../utils/commerce';
import { ResilientImage } from './ResilientImage';

interface CartCheckoutDrawerProps {
  open: boolean;
  cart: CartState;
  locations: CafeLocation[];
  user: UserProfile | null;
  onClose: () => void;
  onUpdateQuantity: (key: string, quantity: number) => Promise<void>;
  onRemoveItem: (key: string) => Promise<void>;
  onApplyPromo: (code: string) => Promise<void>;
  onSubmitOrder: (input: CheckoutInput) => Promise<Order>;
  onOpenOrders: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function CartCheckoutDrawer({
  open,
  cart,
  locations,
  user,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromo,
  onSubmitOrder,
  onOpenOrders,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [applyingPromo, setApplyingPromo] = useState(false);

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      if (!customerName) setCustomerName(user.name);
      if (!email) setEmail(user.email);
    }
  }, [user, customerName, email]);

  useEffect(() => {
    if (!pickupLocation && locations.length > 0) {
      setPickupLocation(locations[0].name);
    }
  }, [locations, pickupLocation]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const liveTotals = calculateCartTotals(cart.items, cart.promoCode, fulfillmentType);

  const handleApplyPromo = async (e: FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    setApplyingPromo(true);
    try {
      await onApplyPromo(promoInput);
      setPromoInput('');
    } catch (err) {
      setPromoError(err instanceof Error ? err.message : 'Unable to apply promo code.');
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleRemovePromo = async () => {
    setPromoError(null);
    setApplyingPromo(true);
    try {
      await onApplyPromo('');
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const payload: CheckoutInput = {
      customerName,
      email,
      phone,
      fulfillmentType,
      address,
      postalCode,
      pickupLocation,
      paymentMethod,
      notes,
    };

    const validation = validateCheckoutInput(payload);
    if (!validation.valid) {
      setFieldErrors(validation.errors as Record<string, string>);
      return;
    }

    setFieldErrors({});
    setPlacingOrder(true);
    try {
      const order = await onSubmitOrder(payload);
      setConfirmedOrder(order);
      setStep('confirmed');
    } catch (err) {
      const typedErr = err as Error & { fieldErrors?: Record<string, string> };
      if (typedErr.fieldErrors) {
        setFieldErrors(typedErr.fieldErrors);
      }
      setSubmitError(typedErr.message || 'Failed to place order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleCloseDrawer = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={handleCloseDrawer}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F5] h-full flex flex-col shadow-2xl border-l border-[#E7DFD6]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E7DFD6] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="p-1.5 -ml-1.5 rounded-md text-[#575049] hover:text-[#1C1917] hover:bg-[#F3EEE8] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-xl font-semibold text-[#1C1917]">
              {step === 'bag' && `Your Bag (${liveTotals.itemCount})`}
              {step === 'checkout' && 'Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close bag drawer"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#575049] hover:text-[#1C1917] hover:bg-[#F3EEE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Shopping Bag */}
        {step === 'bag' && (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <ShoppingBag className="w-10 h-10 text-[#B8ADA2] mb-3" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-[#1C1917]">
                    Your bag is currently empty
                  </p>
                  <p className="text-sm text-[#575049] mt-1.5 max-w-xs">
                    Explore our small-batch espresso drinks, single-origin beans, and fresh morning pastries.
                  </p>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="mt-6 px-5 py-2.5 rounded-md bg-[#1C1917] text-white text-sm font-semibold hover:bg-[#3A2B22] cursor-pointer"
                  >
                    Browse Menu
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Free Delivery Threshold */}
                  <div className="p-3.5 rounded-lg bg-white border border-[#E7DFD6] text-xs">
                    {liveTotals.amountToFreeDelivery > 0 ? (
                      <p className="text-[#4A433C]">
                        Add{' '}
                        <span className="font-semibold text-[#1C1917] tabular-nums">
                          {formatCurrency(liveTotals.amountToFreeDelivery)}
                        </span>{' '}
                        more to unlock complimentary local delivery.
                      </p>
                    ) : (
                      <p className="font-medium text-[#3F6212]">
                        Your order qualifies for complimentary local delivery.
                      </p>
                    )}
                    <div className="mt-2 h-1.5 w-full bg-[#EFEAE2] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#C59B27] transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (liveTotals.subtotal / liveTotals.freeDeliveryThreshold) * 100,
                            ),
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Line Items */}
                  <ul className="divide-y divide-[#E7DFD6]">
                    {cart.items.map((item) => (
                      <li key={item.key} className="py-4 flex gap-4">
                        <div className="w-16 h-16 rounded-md overflow-hidden bg-[#EFEAE2] shrink-0">
                          <ResilientImage
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#1C1917] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#6B635B] mt-0.5">
                                {item.variantLabel}
                              </p>
                            </div>
                            <p className="text-sm font-semibold text-[#1C1917] tabular-nums shrink-0">
                              {formatCurrency(item.unitPrice * item.quantity)}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#DED5CA] rounded bg-white">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${item.name}`}
                                onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center text-[#1C1917] hover:bg-[#F3EEE8] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${item.name}`}
                                onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center text-[#1C1917] hover:bg-[#F3EEE8] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              aria-label={`Remove ${item.name} from bag`}
                              onClick={() => onRemoveItem(item.key)}
                              className="inline-flex items-center gap-1 text-xs text-[#78716C] hover:text-red-700 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code Form */}
                  <div className="pt-2">
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <label htmlFor="promo-code-input" className="sr-only">
                        Promo code
                      </label>
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo code (e.g. KAMRAN15)"
                        className="flex-1 px-3 py-2 text-sm bg-white border border-[#DED5CA] rounded-md text-[#1C1917] placeholder:text-[#8C8279]"
                      />
                      <button
                        type="submit"
                        disabled={applyingPromo || !promoInput.trim()}
                        className="px-4 py-2 rounded-md border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-white disabled:opacity-40 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {promoError && (
                      <p role="alert" className="mt-1.5 text-xs text-red-700">
                        {promoError}
                      </p>
                    )}
                    {cart.promoCode && (
                      <div className="mt-2 flex items-center justify-between text-xs text-[#3F6212]">
                        <span>
                          Code <span className="font-mono font-semibold">{cart.promoCode}</span> applied
                          ({Math.round(liveTotals.discountRate * 100)}% off)
                        </span>
                        <button
                          type="button"
                          onClick={handleRemovePromo}
                          className="text-[#575049] hover:text-[#1C1917] underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bag Footer Summary */}
            {cart.items.length > 0 && (
              <div className="px-6 py-5 bg-white border-t border-[#E7DFD6] space-y-2.5">
                <div className="flex justify-between text-sm text-[#575049]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-[#1C1917]">
                    {formatCurrency(liveTotals.subtotal)}
                  </span>
                </div>
                {liveTotals.discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-[#3F6212]">
                    <span>Promo Discount ({cart.promoCode})</span>
                    <span className="tabular-nums font-medium">
                      −{formatCurrency(liveTotals.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-[#575049]">
                  <span>Estimated Tax (8%)</span>
                  <span className="tabular-nums">{formatCurrency(liveTotals.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-sm text-[#575049]">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {liveTotals.deliveryFee === 0
                      ? 'Free'
                      : formatCurrency(liveTotals.deliveryFee)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E7DFD6] flex justify-between text-base font-semibold text-[#1C1917]">
                  <span>Total</span>
                  <span data-testid="bag-total" className="tabular-nums">
                    {formatCurrency(liveTotals.total)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-3 w-full py-3 rounded-md bg-[#1C1917] hover:bg-[#3A2B22] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Fulfillment Switch */}
              <div>
                <p className="text-xs font-semibold text-[#1C1917] mb-2">
                  Fulfillment Method
                </p>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFEAE2] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('delivery')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      fulfillmentType === 'delivery'
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#575049]'
                    }`}
                  >
                    Local Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('pickup')}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      fulfillmentType === 'pickup'
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#575049]'
                    }`}
                  >
                    Cafe Pickup (Free)
                  </button>
                </div>
              </div>

              {/* Customer Contact */}
              <div className="space-y-3">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#1C1917] mb-1">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Kamran Khan"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-md"
                  />
                  {fieldErrors.customerName && (
                    <p className="mt-1 text-xs text-red-700">{fieldErrors.customerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-email" className="block text-xs font-medium text-[#1C1917] mb-1">
                      Email
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-md"
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#1C1917] mb-1">
                      Phone Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(555) 234-5678"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-md"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.phone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Delivery Address or Pickup Location */}
              {fulfillmentType === 'delivery' ? (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="checkout-address" className="block text-xs font-medium text-[#1C1917] mb-1">
                      Street Address
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="418 Mercer Ave, Apt 4B"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-md"
                    />
                    {fieldErrors.address && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.address}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="checkout-postal" className="block text-xs font-medium text-[#1C1917] mb-1">
                      Postal Code
                    </label>
                    <input
                      id="checkout-postal"
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="10012"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-md"
                    />
                    {fieldErrors.postalCode && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.postalCode}</p>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="checkout-pickup" className="block text-xs font-medium text-[#1C1917] mb-1">
                    Select Cafe Location
                  </label>
                  <select
                    id="checkout-pickup"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-md"
                  >
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.name}>
                        {loc.name} — {loc.address}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Payment Method */}
              <div>
                <p className="text-xs font-semibold text-[#1C1917] mb-2">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`px-3 py-2.5 rounded-md border text-xs font-medium text-left transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#DED5CA] bg-white text-[#1C1917]'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`px-3 py-2.5 rounded-md border text-xs font-medium text-left transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                        : 'border-[#DED5CA] bg-white text-[#1C1917]'
                    }`}
                  >
                    Card at Counter / Online
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="checkout-notes" className="block text-xs font-medium text-[#1C1917] mb-1">
                  Barista Notes (Optional)
                </label>
                <textarea
                  id="checkout-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Extra hot, oat milk preference, gate code..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#DED5CA] rounded-md resize-none"
                />
              </div>

              {submitError && (
                <div role="alert" className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                  {submitError}
                </div>
              )}
            </div>

            {/* Checkout Footer */}
            <div className="px-6 py-5 bg-white border-t border-[#E7DFD6] space-y-3">
              <div className="flex justify-between text-sm text-[#575049]">
                <span>{liveTotals.itemCount} item(s) · {fulfillmentType === 'pickup' ? 'Free Pickup' : liveTotals.deliveryFee === 0 ? 'Free Delivery' : `Delivery ${formatCurrency(liveTotals.deliveryFee)}`}</span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatCurrency(liveTotals.total)}
                </span>
              </div>
              <button
                type="submit"
                disabled={placingOrder}
                className="w-full py-3 rounded-md bg-[#C59B27] hover:bg-[#D4AF37] disabled:opacity-50 text-[#120F0D] text-sm font-semibold transition-colors cursor-pointer tabular-nums"
              >
                {placingOrder
                  ? 'Confirming with Order Service...'
                  : `Place Order · ${formatCurrency(liveTotals.total)}`}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Post-Order Confirmation */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[#3F6212] text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>Order #{confirmedOrder.id} Confirmed</span>
              </div>

              <h3 className="mt-3 font-display text-2xl font-semibold text-[#1C1917]">
                Preparing your fresh roast, {confirmedOrder.customerName}
              </h3>

              <p className="mt-2 text-sm text-[#575049]">
                Inventory has been reserved and your confirmation receipt has been logged by our Notification Service for{' '}
                <span className="font-medium text-[#1C1917]">{confirmedOrder.email}</span>.
              </p>

              {/* Receipt Box */}
              <div className="mt-6 p-4 rounded-lg bg-white border border-[#E7DFD6] space-y-3 text-sm">
                <div className="flex justify-between text-xs text-[#6B635B] pb-2 border-b border-[#F0EAE2]">
                  <span>Order ID</span>
                  <span className="font-mono font-medium text-[#1C1917]">
                    {confirmedOrder.id}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#6B635B]">
                  <span>Fulfillment</span>
                  <span className="text-[#1C1917] font-medium">
                    {confirmedOrder.fulfillmentType === 'pickup'
                      ? `Pickup · ${confirmedOrder.pickupLocation}`
                      : `Delivery · ${confirmedOrder.address}`}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#6B635B]">
                  <span>Payment</span>
                  <span className="text-[#1C1917] font-medium">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery'
                      : 'Card Payment'}
                  </span>
                </div>

                <ul className="pt-2 border-t border-[#F0EAE2] space-y-1.5 text-xs">
                  {confirmedOrder.items.map((item) => (
                    <li key={item.key} className="flex justify-between gap-2">
                      <span className="text-[#4A433C]">
                        {item.quantity} × {item.name} ({item.variantLabel})
                      </span>
                      <span className="tabular-nums font-medium text-[#1C1917]">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 border-t border-[#E7DFD6] flex justify-between font-semibold text-[#1C1917]">
                  <span>Total Paid / Due</span>
                  <span className="tabular-nums">
                    {formatCurrency(confirmedOrder.totals.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  handleCloseDrawer();
                  onOpenOrders();
                }}
                className="w-full py-3 rounded-md bg-[#1C1917] hover:bg-[#3A2B22] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Track Order & View Microservices
              </button>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-2.5 rounded-md border border-[#DED5CA] text-[#1C1917] hover:bg-[#EFEAE2] text-sm font-medium transition-colors cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
